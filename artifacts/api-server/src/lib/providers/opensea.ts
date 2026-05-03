import type { NFTCollection, NFTProvider } from "./types.js";
import { logger } from "../logger.js";

const OPENSEA_API_BASE = "https://api.opensea.io/api/v2";
const CACHE_TTL_MS = 60_000; // 60-second in-memory cache

// ─── Simple in-memory cache ───────────────────────────────────────────────────
interface CacheEntry<T> { data: T; expiresAt: number; }
const cache = new Map<string, CacheEntry<unknown>>();

function cacheGet<T>(key: string): T | null {
  const entry = cache.get(key) as CacheEntry<T> | undefined;
  if (!entry || Date.now() > entry.expiresAt) { cache.delete(key); return null; }
  return entry.data;
}
function cacheSet<T>(key: string, data: T, ttl = CACHE_TTL_MS) {
  cache.set(key, { data, expiresAt: Date.now() + ttl });
}

// ─── OpenSea v2 raw types ─────────────────────────────────────────────────────
interface OSCollection {
  collection: string;       // this IS the slug
  name: string;
  description?: string | null;
  image_url?: string | null;
  banner_image_url?: string | null;
  safelist_status?: string;
  total_supply?: number | null;
  opensea_url?: string | null;
}

interface OSStatsInterval {
  interval: "one_day" | "seven_day" | "thirty_day";
  volume: number;
  volume_diff?: number;
  volume_change?: number;
  sales: number;
  sales_diff?: number;
  average_price?: number;
}

interface OSStats {
  total: {
    volume?: number;
    sales?: number;
    average_price?: number;
    num_owners?: number;
    market_cap?: number;
    floor_price?: number;
    floor_price_symbol?: string;
    listed_count?: number;
    num_listings?: number;
  };
  intervals?: OSStatsInterval[];
}

// ─── Normalization helpers ────────────────────────────────────────────────────
function computeBubbleScore(c: Omit<NFTCollection, "bubbleScore">): number {
  let score = 50;
  if (c.volume24h)     score += Math.min(25, c.volume24h / 60);
  if (c.floorChange24h) score += c.floorChange24h * 1.2;
  if (c.sales24h)      score += Math.min(10, c.sales24h / 60);
  if (c.holders)       score += Math.min(10, c.holders / 2000);
  return Math.max(0, Math.min(100, Math.round(score)));
}

function normalizeCollection(
  meta: OSCollection,
  stats: OSStats | null,
): NFTCollection {
  const slug = meta.collection;
  const marketplaceUrl = meta.opensea_url ?? `https://opensea.io/collection/${slug}`;

  // --- Stats extraction (keyed by interval, never by index) ------------------
  const byInterval = new Map<string, OSStatsInterval>();
  for (const iv of stats?.intervals ?? []) byInterval.set(iv.interval, iv);

  const day   = byInterval.get("one_day");
  const week  = byInterval.get("seven_day");
  const month = byInterval.get("thirty_day");

  const floorPrice   = stats?.total?.floor_price   ?? null;
  const floorCurrency = stats?.total?.floor_price_symbol ?? (floorPrice != null ? "ETH" : null);
  const volume24h    = day?.volume   ?? null;
  const volume7d     = week?.volume  ?? null;
  const volume30d    = month?.volume ?? null;
  const sales24h     = day?.sales    ?? null;
  const holders      = stats?.total?.num_owners ?? null;
  const marketCap    = stats?.total?.market_cap ?? null;
  const listedCount  = stats?.total?.listed_count ?? stats?.total?.num_listings ?? null;
  const totalSupply  = meta.total_supply ?? null;

  // OpenSea doesn't expose floor-price % change directly;
  // use one-day volume_change as a momentum proxy when available
  const floorChange24h = day?.volume_change != null
    ? parseFloat((day.volume_change * 100).toFixed(2))
    : null;

  const image  = meta.image_url  ?? null;
  const banner = meta.banner_image_url ?? null;

  const verified =
    meta.safelist_status === "verified" ||
    meta.safelist_status === "approved";

  const base = {
    id: slug,
    name: meta.name ?? slug,
    slug,
    chain: "ethereum" as const,
    image,
    banner,
    description: meta.description ?? null,
    floorPrice,
    floorCurrency,
    floorChange1h:  null,   // not available from OpenSea v2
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
    marketCapEstimate: marketCap ?? (floorPrice && totalSupply ? floorPrice * totalSupply : null),
    verified,
    marketplaceUrl,
    marketplaces: { openSea: marketplaceUrl },
    dataSource: "opensea" as const,
  };

  return { ...base, bubbleScore: computeBubbleScore(base) };
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export class OpenSeaProvider implements NFTProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async apiFetch<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${OPENSEA_API_BASE}${path}`);
    if (params) {
      for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    }
    const res = await globalThis.fetch(url.toString(), {
      headers: { "X-API-KEY": this.apiKey, "Accept": "application/json" },
    });
    if (!res.ok) {
      throw new Error(`OpenSea ${res.status} ${res.statusText} — ${url.pathname}`);
    }
    return res.json() as Promise<T>;
  }

  // Fetch stats for a single slug, returns null on failure (never throws)
  private async fetchStats(slug: string): Promise<OSStats | null> {
    const cacheKey = `stats:${slug}`;
    const cached = cacheGet<OSStats>(cacheKey);
    if (cached) return cached;
    try {
      const data = await this.apiFetch<OSStats>(`/collections/${slug}/stats`);
      cacheSet(cacheKey, data);
      return data;
    } catch {
      return null;
    }
  }

  async getTrendingCollections(params?: {
    limit?: number;
    sortBy?: string;
  }): Promise<NFTCollection[]> {
    const limit = Math.min(params?.limit ?? 20, 50);
    const cacheKey = `trending:${limit}`;
    const cached = cacheGet<NFTCollection[]>(cacheKey);
    if (cached) {
      logger.info({ count: cached.length, source: "cache" }, "Trending collections served from cache");
      return cached;
    }

    logger.info({ limit }, "Fetching trending collections from OpenSea");

    // 1. Fetch collection metadata list
    const listData = await this.apiFetch<{ collections: OSCollection[] }>("/collections", {
      chain: "ethereum",
      limit: String(limit),
      order_by: "seven_day_volume",
    });

    const metas = listData.collections ?? [];
    logger.info({ count: metas.length }, "OpenSea collections metadata fetched");

    // 2. Fetch stats for each slug — keyed by slug, never by index
    const statsResults = await Promise.allSettled(
      metas.map((m) => this.fetchStats(m.collection)),
    );

    const statsMap = new Map<string, OSStats | null>();
    let successCount = 0;
    let failCount = 0;
    for (let i = 0; i < metas.length; i++) {
      const slug = metas[i].collection;
      const result = statsResults[i];
      if (result.status === "fulfilled" && result.value) {
        statsMap.set(slug, result.value);
        successCount++;
      } else {
        statsMap.set(slug, null);
        failCount++;
      }
    }
    logger.info({ successCount, failCount }, "OpenSea stats fetch complete");

    // 3. Normalize — merge metadata + stats BY SLUG
    const collections = metas.map((meta) => {
      const stats = statsMap.get(meta.collection) ?? null;
      const normalized = normalizeCollection(meta, stats);
      logger.debug({
        slug: normalized.slug,
        name: normalized.name,
        image: normalized.image,
        floorPrice: normalized.floorPrice,
        volume24h: normalized.volume24h,
        source: "opensea",
      }, "Normalized collection");
      return normalized;
    });

    cacheSet(cacheKey, collections);
    return collections;
  }

  async searchCollections(query: string): Promise<NFTCollection[]> {
    const q = query.toLowerCase();
    try {
      const all = await this.getTrendingCollections({ limit: 50 });
      return all.filter(
        (c) => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q),
      );
    } catch (err) {
      logger.error({ err }, "OpenSea searchCollections failed");
      throw err;
    }
  }

  async getCollection(slug: string): Promise<NFTCollection | null> {
    // Check if we already have it in the trending cache
    const cached = cacheGet<NFTCollection[]>(`trending:50`);
    if (cached) {
      const found = cached.find((c) => c.slug === slug);
      if (found) return found;
    }

    try {
      const [meta, stats] = await Promise.all([
        this.apiFetch<OSCollection>(`/collections/${slug}`),
        this.fetchStats(slug),
      ]);
      return normalizeCollection(meta, stats);
    } catch (err) {
      logger.error({ err, slug }, "OpenSea getCollection failed");
      return null;
    }
  }
}
