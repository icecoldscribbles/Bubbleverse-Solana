/**
 * Reservoir Protocol provider — free public API, no key required.
 * Docs: https://docs.reservoir.tools/reference/getcollectionsv7
 */
import type { NFTCollection, NFTProvider } from "./types.js";
import { logger } from "../logger.js";

const BASE = "https://api.reservoir.tools";
const CACHE_TTL_MS = 90_000; // 90-second cache (stay well under public rate limit)

// ─── In-memory cache ──────────────────────────────────────────────────────────
interface CacheEntry<T> { data: T; expiresAt: number }
const cache = new Map<string, CacheEntry<unknown>>();

function cacheGet<T>(key: string): T | null {
  const entry = cache.get(key) as CacheEntry<T> | undefined;
  if (!entry || Date.now() > entry.expiresAt) { cache.delete(key); return null; }
  return entry.data;
}
function cacheSet<T>(key: string, data: T, ttl = CACHE_TTL_MS) {
  cache.set(key, { data, expiresAt: Date.now() + ttl });
}

// ─── Reservoir raw types (v7) ─────────────────────────────────────────────────
interface RPrice {
  currency?: { symbol?: string };
  amount?: { decimal?: number; native?: number };
}

interface RCollection {
  id?: string;
  slug?: string;
  name?: string;
  description?: string | null;
  image?: string | null;
  banner?: string | null;
  tokenCount?: string | number | null;
  ownerCount?: number | null;
  onSaleCount?: string | number | null;
  isSpam?: boolean;
  openseaVerificationStatus?: string | null;
  contractKind?: string;
  floorAsk?: { price?: RPrice | null } | null;
  topBid?: { price?: RPrice | null } | null;
  volume?: {
    "1day"?: number | null;
    "7day"?: number | null;
    "30day"?: number | null;
    allTime?: number | null;
  } | null;
  volumeChange?: {
    "1day"?: number | null;
    "7day"?: number | null;
    "30day"?: number | null;
  } | null;
  floorSaleChange?: {
    "1day"?: number | null;
    "7day"?: number | null;
    "30day"?: number | null;
  } | null;
  salesCount?: {
    "1day"?: string | number | null;
    "7day"?: string | number | null;
    "30day"?: string | number | null;
  } | null;
  marketCap?: number | null;
  primaryContract?: string;
}

// ─── Normalization ────────────────────────────────────────────────────────────
function pct(raw: number | null | undefined): number | null {
  if (raw == null) return null;
  // Reservoir returns fractional change: 0.15 = +15%
  return parseFloat((raw * 100).toFixed(2));
}

function num(v: string | number | null | undefined): number | null {
  if (v == null) return null;
  const n = Number(v);
  return isFinite(n) ? n : null;
}

function bubbleScore(c: Omit<NFTCollection, "bubbleScore">): number {
  let s = 50;
  if (c.volume24h)      s += Math.min(25, c.volume24h / 50);
  if (c.floorChange24h) s += c.floorChange24h * 1.5;
  if (c.sales24h)       s += Math.min(10, c.sales24h / 50);
  if (c.holders)        s += Math.min(10, c.holders / 2000);
  return Math.max(1, Math.min(100, Math.round(s)));
}

function normalize(r: RCollection): NFTCollection {
  const slug = r.slug ?? r.id ?? r.primaryContract ?? "unknown";
  const floorPrice   = r.floorAsk?.price?.amount?.decimal ?? null;
  const floorCurrency = r.floorAsk?.price?.currency?.symbol ?? (floorPrice != null ? "ETH" : null);
  const topOffer     = r.topBid?.price?.amount?.decimal ?? null;
  const volume24h    = r.volume?.["1day"] ?? null;
  const volume7d     = r.volume?.["7day"] ?? null;
  const volume30d    = r.volume?.["30day"] ?? null;
  const sales24h     = num(r.salesCount?.["1day"]);
  const holders      = r.ownerCount ?? null;
  const totalSupply  = num(r.tokenCount);
  const listedCount  = num(r.onSaleCount);
  const marketCapEstimate = r.marketCap ?? (floorPrice && totalSupply ? floorPrice * totalSupply : null);
  const floorChange24h = pct(r.floorSaleChange?.["1day"]);
  const verified =
    r.openseaVerificationStatus === "verified" ||
    r.openseaVerificationStatus === "approved";
  const marketplaceUrl = `https://opensea.io/collection/${slug}`;

  const base = {
    id: slug,
    slug,
    name: r.name ?? slug,
    description: r.description ?? null,
    image: r.image ?? null,
    banner: r.banner ?? null,
    chain: "ethereum" as const,
    floorPrice,
    floorCurrency,
    floorChange1h:  null,   // not available from Reservoir
    floorChange24h,
    floorChange7d:  null,
    floorChange30d: null,
    volume24h,
    volume7d,
    volume30d,
    sales24h,
    listedCount,
    totalSupply,
    holders,
    marketCapEstimate,
    verified,
    marketplaceUrl,
    marketplaces: { openSea: marketplaceUrl },
    dataSource: "reservoir" as const,
    topOffer,
  };

  return { ...base, bubbleScore: bubbleScore(base) };
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export class ReservoirProvider implements NFTProvider {
  private apiKey: string | null;

  constructor(apiKey?: string) {
    this.apiKey = apiKey ?? null;
  }

  private async apiFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
    const url = new URL(`${BASE}${path}`);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

    const headers: Record<string, string> = { Accept: "application/json" };
    if (this.apiKey) headers["x-api-key"] = this.apiKey;

    const res = await globalThis.fetch(url.toString(), { headers });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Reservoir ${res.status} ${res.statusText} — ${url.pathname}: ${body.slice(0, 200)}`);
    }
    return res.json() as Promise<T>;
  }

  async getTrendingCollections(params?: {
    limit?: number;
    sortBy?: string;
  }): Promise<NFTCollection[]> {
    const limit = Math.min(params?.limit ?? 50, 100);
    const cacheKey = `trending:${limit}`;
    const cached = cacheGet<NFTCollection[]>(cacheKey);
    if (cached) {
      logger.info({ count: cached.length, source: "cache" }, "Reservoir trending served from cache");
      return cached;
    }

    logger.info({ limit }, "Fetching trending collections from Reservoir");

    const data = await this.apiFetch<{ collections: RCollection[] }>("/collections/v7", {
      sortBy: "1DayVolume",
      limit: String(limit),
      normalizeRoyalties: "false",
      useNonFlaggedFloorAsk: "false",
      includeTopBid: "true",
      includeSalesCount: "true",
    });

    const collections = (data.collections ?? [])
      .filter((c) => !c.isSpam)
      .map(normalize);

    logger.info({ count: collections.length }, "Reservoir collections normalized");
    cacheSet(cacheKey, collections);
    return collections;
  }

  async searchCollections(query: string): Promise<NFTCollection[]> {
    const q = query.toLowerCase().trim();
    const cacheKey = `search:${q}`;
    const cached = cacheGet<NFTCollection[]>(cacheKey);
    if (cached) return cached;

    try {
      const data = await this.apiFetch<{ collections: RCollection[] }>("/search/collections/v2", {
        name: q,
        limit: "20",
      });
      const results = (data.collections ?? []).map(normalize);
      cacheSet(cacheKey, results, 30_000);
      return results;
    } catch (err) {
      logger.warn({ err, q }, "Reservoir search failed, filtering trending instead");
      const all = await this.getTrendingCollections({ limit: 100 });
      return all.filter((c) => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q));
    }
  }

  async getCollection(slug: string): Promise<NFTCollection | null> {
    const cacheKey = `col:${slug}`;
    const cached = cacheGet<NFTCollection>(cacheKey);
    if (cached) return cached;

    // Check trending cache first (no extra fetch needed)
    const trend = cacheGet<NFTCollection[]>(`trending:50`) ?? cacheGet<NFTCollection[]>(`trending:100`);
    if (trend) {
      const found = trend.find((c) => c.slug === slug || c.id === slug);
      if (found) return found;
    }

    try {
      const data = await this.apiFetch<{ collections: RCollection[] }>("/collections/v7", {
        slug,
        includeTopBid: "true",
        includeSalesCount: "true",
      });
      const raw = data.collections?.[0];
      if (!raw) return null;
      const col = normalize(raw);
      cacheSet(cacheKey, col, 60_000);
      return col;
    } catch (err) {
      logger.error({ err, slug }, "Reservoir getCollection failed");
      return null;
    }
  }
}
