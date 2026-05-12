import type { NFTCollection, NFTProvider } from "./types.js";

const TENSOR_BASE  = "https://api.mainnet.tensordev.io/api/v1";
const LAMPORTS     = 1_000_000_000;
const LIST_TTL     = 60_000;    // 60 s — cached response lifetime
const MIN_INTERVAL = 1_100;     // 1.1 s between Tensor API calls (rate limit: 1 req/sec)

// ── TTL cache ─────────────────────────────────────────────────────────────────
type CacheEntry<T> = { data: T; expires: number };
const _cache = new Map<string, CacheEntry<unknown>>();
function cget<T>(key: string): T | null {
  const e = _cache.get(key);
  return e && Date.now() < e.expires ? (e.data as T) : null;
}
function cset<T>(key: string, data: T, ttl = LIST_TTL) {
  _cache.set(key, { data, expires: Date.now() + ttl });
}

// ── Rate limiter ──────────────────────────────────────────────────────────────
// Ensures at most 1 actual HTTP request per MIN_INTERVAL ms.
// Also collapses concurrent in-flight requests for the same URL.
let _lastCallAt = 0;
const _pending  = new Map<string, Promise<Response>>();

async function rateLimitedFetch(url: string, headers: Record<string, string>): Promise<Response> {
  const existing = _pending.get(url);
  if (existing) return existing;

  // Create and register the promise BEFORE any await so concurrent callers
  // see it immediately and are deduplicated (avoids the rate-limit race).
  const promise: Promise<Response> = (async () => {
    const wait = MIN_INTERVAL - (Date.now() - _lastCallAt);
    if (wait > 0) await new Promise<void>(r => setTimeout(r, wait));
    _lastCallAt = Date.now();
    return fetch(url, {
      headers: { ...headers, Accept: "application/json" },
      signal:  AbortSignal.timeout(20_000),
    });
  })().finally(() => _pending.delete(url));

  _pending.set(url, promise);
  return promise;
}

// ── Tensor API types ──────────────────────────────────────────────────────────
// Actual response shape discovered from API introspection.

interface TensorStats {
  buyNowPrice?:         string | null; // lamports — current floor (best listing)
  sellNowPrice?:        string | null; // lamports — best bid / top offer
  volume24h?:           string | null; // lamports — 24 h trading volume
  volume7d?:            string | null; // lamports — 7 d trading volume
  volumeAll?:           string | null; // lamports — all-time volume
  floor24h?:            number | null; // decimal fraction — 24 h floor change (-0.0158 = −1.58 %)
  floor7d?:             number | null; // decimal fraction — 7 d floor change
  floor1h?:             number | null; // decimal fraction — 1 h floor change
  numListed?:           number | null;
  numMints?:            number | null; // supply
  sales24h?:            number | null;
  numBids?:             number | null;
  marketCap?:           string | null; // lamports
}

interface TensorCollection {
  collId:              string;          // Tensor's UUID — NOT the on-chain address
  name:                string;
  slugDisplay?:        string | null;
  slugMe?:             string | null;   // Magic Eden slug (use for ME link + search)
  symbol?:             string | null;
  description?:        string | null;
  imageUri?:           string | null;
  tensorVerified?:     boolean;
  tensorWhitelisted?:  boolean;
  whitelistV2Pda?:     [string, number] | null; // [onChainAddress, version]
  stats?:              TensorStats | null;
}

interface TensorListResponse {
  page:        number;
  total:       number;
  collections: TensorCollection[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function toSOL(lamports?: string | number | null): number | null {
  if (lamports == null) return null;
  const n = typeof lamports === "string" ? parseFloat(lamports) : lamports;
  if (!isFinite(n) || n <= 0) return null;
  return Math.round((n / LAMPORTS) * 1000) / 1000;
}

// floor1h/floor24h/floor7d from Tensor are decimal fractions (e.g. -0.0158 = -1.58 %).
function decimalToPercent(v?: number | null): number | null {
  if (v == null || !isFinite(v)) return null;
  return Math.round(v * 100 * 100) / 100; // preserve 2 decimal places
}

// Rewrite IPFS image URLs to a reliable public gateway.
function normalizeImageUrl(url?: string | null): string | null {
  if (!url) return null;
  const subCid = url.match(/^https?:\/\/([a-zA-Z0-9]+)\.ipfs\.[^/]+(\/.*)?$/);
  if (subCid) return `https://w3s.link/ipfs/${subCid[1]}${subCid[2] ?? ""}`;
  const pathGw = url.match(
    /^https?:\/\/(?:nftstorage\.link|dweb\.link|ipfs\.io|api\.ipfsbrowser\.com|[^/]*\.mypinata\.cloud|[^/]*\.pinata\.cloud)\/ipfs\/(.+)$/,
  );
  if (pathGw) return `https://w3s.link/ipfs/${pathGw[1]}`;
  return url;
}

function normalize(c: TensorCollection): NFTCollection {
  const s          = c.stats ?? {};
  const meSlug     = c.slugMe ?? c.slugDisplay ?? c.collId;
  const tensorUrl  = `https://www.tensor.trade/trade/${c.collId}`;
  const meUrl      = `https://magiceden.io/marketplace/${meSlug}`;
  const onChainAddr = Array.isArray(c.whitelistV2Pda) ? c.whitelistV2Pda[0] : null;

  const floorSOL   = toSOL(s.buyNowPrice);
  const topOffer   = toSOL(s.sellNowPrice);
  const vol24h     = toSOL(s.volume24h);
  const vol7d      = toSOL(s.volume7d);
  const volAll     = toSOL(s.volumeAll);
  const supply     = typeof s.numMints === "number" ? s.numMints : null;

  // Tensor returns floor changes as decimal fractions; convert to %
  const chg1h  = decimalToPercent(s.floor1h);
  const chg24h = decimalToPercent(s.floor24h);
  const chg7d  = decimalToPercent(s.floor7d);

  const marketCapSOL = toSOL(s.marketCap);

  return {
    id:                c.collId,
    slug:              meSlug,
    symbol:            c.symbol ?? null,
    collectionAddress: onChainAddr,
    name:              c.name,
    chain:             "solana",
    image:             normalizeImageUrl(c.imageUri),
    banner:            null,
    description:       c.description ?? null,
    floorPrice:        floorSOL,
    floorCurrency:     "SOL",
    floorChange1h:     chg1h,
    floorChange24h:    chg24h,   // real 24 h % change from Tensor
    floorChange7d:     chg7d,
    floorChange30d:    null,
    volume24h:         vol24h,   // real 24 h volume from Tensor (lamports → SOL)
    volume7d:          vol7d,
    volume30d:         volAll,   // all-time as proxy for volume30d
    sales24h:          typeof s.sales24h === "number" ? s.sales24h : null,
    listedCount:       typeof s.numListed === "number" ? s.numListed : null,
    totalSupply:       supply,
    holders:           null,
    marketCapEstimate: marketCapSOL,
    verified:          c.tensorVerified ?? c.tensorWhitelisted ?? true,
    topOffer,
    marketplaceUrl:    tensorUrl,
    marketplaces:      { magicEden: meUrl, tensor: tensorUrl },
    bubbleScore:       null,
    dataSource:        "tensor",
  };
}

// ── Provider ──────────────────────────────────────────────────────────────────

export class TensorProvider implements NFTProvider {
  private readonly apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getTrendingCollections(params?: { limit?: number; sortBy?: string }): Promise<NFTCollection[]> {
    const limit = Math.min(params?.limit ?? 100, 200);
    const ckey  = `tensor:list:${limit}`;

    const cached = cget<NFTCollection[]>(ckey);
    if (cached) return this.applySortBy(cached, params?.sortBy);

    const url = `${TENSOR_BASE}/collections?sortBy=statsV2.volume24h:desc&limit=${limit}`;
    const res = await rateLimitedFetch(url, { "X-TENSOR-API-KEY": this.apiKey });

    if (!res.ok) throw new Error(`Tensor API ${res.status}: ${res.statusText}`);

    const raw   = await res.json() as TensorListResponse | TensorCollection[];
    const items = Array.isArray(raw) ? raw : (raw.collections ?? []);

    const collections = items.filter(c => c.collId && c.name).map(normalize);
    cset(ckey, collections, LIST_TTL);
    return this.applySortBy(collections, params?.sortBy);
  }

  private applySortBy(cols: NFTCollection[], sortBy?: string): NFTCollection[] {
    if (!sortBy || sortBy === "volume24h") return cols;
    const out = [...cols];
    if (sortBy === "gainers")    return out.filter(c => (c.floorChange24h ?? 0) > 0).sort((a, b) => (b.floorChange24h ?? -999) - (a.floorChange24h ?? -999));
    if (sortBy === "losers")     return out.filter(c => (c.floorChange24h ?? 0) < 0).sort((a, b) => (a.floorChange24h ?? 999)  - (b.floorChange24h ?? 999));
    if (sortBy === "floorPrice") return out.sort((a, b) => (b.floorPrice ?? 0) - (a.floorPrice ?? 0));
    if (sortBy === "listedCount")return out.sort((a, b) => (b.listedCount ?? 0) - (a.listedCount ?? 0));
    return out;
  }

  async searchCollections(query: string): Promise<NFTCollection[]> {
    const all = await this.getTrendingCollections({ limit: 200 });
    const q   = query.toLowerCase();
    return all.filter(c => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q));
  }

  async getCollection(slug: string): Promise<NFTCollection | null> {
    const all = await this.getTrendingCollections({ limit: 200 });
    return all.find(c => c.slug === slug || c.id === slug) ?? null;
  }
}
