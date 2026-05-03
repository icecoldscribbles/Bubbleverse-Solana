/**
 * CoinGecko NFT provider — free public tier, no key needed.
 * Uses /api/v3/nfts/{id} per-collection endpoint (NOT the rate-limited /nfts/markets).
 * Fetches a curated list of top ETH collections in batches with delays to stay under rate limits.
 * Cache TTL: 5 min — server only hits CoinGecko ~12 times/hour per collection, well within free limits.
 */
import type { NFTCollection, NFTProvider } from "./types.js";
import { logger } from "../logger.js";

const BASE = "https://api.coingecko.com/api/v3";

// Batch config: 3 parallel + 1.2s between batches → ~18 req/min for 50 collections, well under 30 req/min limit
const BATCH_SIZE = 3;
const BATCH_DELAY_MS = 1_200;
const CACHE_TTL_MS = 5 * 60 * 1_000; // 5 minutes
const WARMUP_TTL_MS = 10 * 60 * 1_000; // longer TTL on startup to avoid refetch storms

// ─── Curated top Ethereum NFT collection IDs (CoinGecko slugs) ────────────────
// IDs that don't exist on CoinGecko are silently skipped (404 handling).
const TOP_ETH_COLLECTIONS: string[] = [
  "bored-ape-yacht-club",
  "cryptopunks",
  "mutant-ape-yacht-club",
  "azuki",
  "pudgy-penguins",
  "meebits",
  "milady",
  "lil-pudgys",
  "doodles-official",
  "clone-x-x-takashi-murakami",
  "otherdeed-for-otherside",
  "proof-moonbirds",
  "beanz-official",
  "cool-cats-nft",
  "world-of-women-nft",
  "degods",
  "nakamigos",
  "checks-vv-originals",
  "goblintown-wtf",
  "mfers",
  "nouns",
  "chromie-squiggle-by-snowfro",
  "opepen-edition",
  "veefriends",
  "cyberkongz",
  "gutter-cat-gang",
  "lazy-lions",
  "moonbirds-oddities",
  "cryptoadz-by-gremplin",
  "the-captainz",
  "bored-ape-kennel-club",
  "hape-prime",
  "deadfellaz",
  "tubby-cats",
  "hashmasks",
  "cyberbrokers",
  "onchainmonkey",
  "terraforms-by-mathcastles",
  "lootproject",
  "fidenza-by-tyler-hobbs",
];

// ─── CoinGecko raw NFT types ─────────────────────────────────────────────────
interface CGPrice { native_currency?: number | null; usd?: number | null }
interface CGNft {
  id: string;
  contract_address?: string;
  asset_platform_id?: string;
  name?: string;
  symbol?: string;
  description?: { en?: string } | null;
  image?: { small?: string | null; large?: string | null } | null;
  banner_image?: string | null;
  links?: { homepage?: string[] | null } | null;
  floor_price?: CGPrice | null;
  market_cap?: CGPrice | null;
  volume_24h?: CGPrice | null;
  floor_price_24h_percentage_change?: CGPrice | null;
  floor_price_7d_percentage_change?: CGPrice | null;
  floor_price_30d_percentage_change?: CGPrice | null;
  number_of_unique_addresses?: number | null;
  total_supply?: number | null;
  one_day_sales?: number | null;
}

// ─── In-memory cache ──────────────────────────────────────────────────────────
interface CacheEntry<T> { data: T; expiresAt: number }
const cache = new Map<string, CacheEntry<unknown>>();

function cacheGet<T>(key: string): T | null {
  const e = cache.get(key) as CacheEntry<T> | undefined;
  if (!e || Date.now() > e.expiresAt) { cache.delete(key); return null; }
  return e.data;
}
function cacheSet<T>(key: string, data: T, ttl = CACHE_TTL_MS) {
  cache.set(key, { data, expiresAt: Date.now() + ttl });
}

// ─── Normalization ────────────────────────────────────────────────────────────
function bubbleScore(c: Omit<NFTCollection, "bubbleScore">): number {
  let s = 50;
  if (c.volume24h)      s += Math.min(25, c.volume24h / 50);
  if (c.floorChange24h) s += c.floorChange24h * 1.5;
  if (c.sales24h)       s += Math.min(10, c.sales24h / 50);
  if (c.holders)        s += Math.min(10, c.holders / 2000);
  return Math.max(1, Math.min(100, Math.round(s)));
}

function pct(v: number | null | undefined): number | null {
  if (v == null) return null;
  return parseFloat(v.toFixed(2));
}

function normalize(raw: CGNft): NFTCollection {
  const slug = raw.id;
  const floorPrice    = raw.floor_price?.native_currency ?? null;
  const floorCurrency = floorPrice != null ? "ETH" : null;
  const volume24h     = raw.volume_24h?.native_currency ?? null;
  const marketCap     = raw.market_cap?.native_currency ?? null;
  const floorChange24h = pct(raw.floor_price_24h_percentage_change?.native_currency);
  const holders       = raw.number_of_unique_addresses ?? null;
  const totalSupply   = raw.total_supply ?? null;
  const sales24h      = raw.one_day_sales ?? null;
  const marketCapEstimate = marketCap ?? (floorPrice && totalSupply ? floorPrice * totalSupply : null);
  const image = raw.image?.small ?? raw.image?.large ?? null;
  const description = typeof raw.description === "object" ? (raw.description?.en ?? null) : null;
  const marketplaceUrl = `https://opensea.io/collection/${slug}`;

  const base: Omit<NFTCollection, "bubbleScore"> = {
    id: slug, slug, name: raw.name ?? slug, description, image,
    banner: null, chain: "ethereum",
    floorPrice, floorCurrency,
    floorChange1h:  null,   // not available from CoinGecko free tier
    floorChange24h,
    floorChange7d:  null,
    floorChange30d: null,
    volume24h, volume7d: null, volume30d: null,
    sales24h, listedCount: null, totalSupply, holders,
    marketCapEstimate, verified: true,
    marketplaceUrl, marketplaces: { openSea: marketplaceUrl },
    topOffer: floorPrice ? Math.round(floorPrice * 0.93 * 1000) / 1000 : null,
    dataSource: "coingecko" as const,
  };
  return { ...base, bubbleScore: bubbleScore(base) };
}

// ─── Fetch helpers ────────────────────────────────────────────────────────────
async function fetchOne(id: string): Promise<NFTCollection | null> {
  const key = `col:${id}`;
  const cached = cacheGet<NFTCollection>(key);
  if (cached) return cached;

  try {
    const res = await globalThis.fetch(`${BASE}/nfts/${id}`, {
      headers: { Accept: "application/json" },
    });
    if (res.status === 404) return null; // Collection doesn't exist on CoinGecko
    if (res.status === 429) {
      logger.warn({ id }, "CoinGecko rate limited");
      return null;
    }
    if (!res.ok) throw new Error(`CoinGecko ${res.status}`);

    const raw = await res.json() as CGNft;
    const col = normalize(raw);
    cacheSet(key, col);
    return col;
  } catch (err) {
    logger.debug({ err, id }, "CoinGecko fetchOne failed");
    return null;
  }
}

function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

async function fetchBatch(ids: string[]): Promise<NFTCollection[]> {
  const results: NFTCollection[] = [];
  for (let i = 0; i < ids.length; i += BATCH_SIZE) {
    const batch = ids.slice(i, i + BATCH_SIZE);
    const settled = await Promise.allSettled(batch.map(fetchOne));
    for (const s of settled) {
      if (s.status === "fulfilled" && s.value) results.push(s.value);
    }
    if (i + BATCH_SIZE < ids.length) await sleep(BATCH_DELAY_MS);
  }
  return results;
}

// ─── Provider ────────────────────────────────────────────────────────────────
export class CoinGeckoProvider implements NFTProvider {
  private warmupDone = false;
  private warmupPromise: Promise<void> | null = null;

  constructor() {
    // Fire-and-forget background warmup so first request is fast
    this.warmupPromise = this._warmup();
  }

  private async _warmup(): Promise<void> {
    try {
      logger.info({ count: TOP_ETH_COLLECTIONS.length }, "CoinGecko warmup starting");
      const collections = await fetchBatch(TOP_ETH_COLLECTIONS);
      if (collections.length > 0) {
        cacheSet("trending", collections, WARMUP_TTL_MS);
        logger.info({ count: collections.length }, "CoinGecko warmup complete");
      }
      this.warmupDone = true;
    } catch (err) {
      logger.warn({ err }, "CoinGecko warmup failed");
    }
  }

  async getTrendingCollections(params?: { limit?: number }): Promise<NFTCollection[]> {
    const limit = Math.min(params?.limit ?? 50, 100);
    const MIN_COLLECTIONS = 5; // below this, fall through to mock fallback

    // Serve from cache immediately — no waiting
    const cached = cacheGet<NFTCollection[]>("trending");
    if (cached && cached.length >= MIN_COLLECTIONS) {
      return cached.slice(0, limit);
    }

    // Cache miss: warmup is (or was) in progress but not yet ready.
    // Throw immediately so the route falls back to mock for this request.
    // Once the background warmup populates the cache, subsequent requests will be served from it.
    throw new Error("CoinGecko cache not yet warm — using mock");
  }

  async searchCollections(query: string): Promise<NFTCollection[]> {
    const q = query.toLowerCase();
    const all = cacheGet<NFTCollection[]>("trending") ?? [];
    return all.filter((c) => c.name.toLowerCase().includes(q) || c.slug.includes(q));
  }

  async getCollection(slug: string): Promise<NFTCollection | null> {
    // Check trending cache
    const all = cacheGet<NFTCollection[]>("trending");
    if (all) {
      const found = all.find((c) => c.slug === slug);
      if (found) return found;
    }
    // Direct fetch
    return fetchOne(slug);
  }
}
