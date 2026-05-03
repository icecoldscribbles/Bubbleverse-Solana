/**
 * Browser-side Reservoir Protocol client.
 * Reservoir supports CORS — the browser calls their API directly.
 * Free public rate limit: ~10 req/min (no key). Use VITE_RESERVOIR_API_KEY for higher limits.
 * Docs: https://docs.reservoir.tools/reference/getcollectionsv7
 */
import type { NFTCollection } from "./types";

const BASE = "https://api.reservoir.tools";
const API_KEY = import.meta.env.VITE_RESERVOIR_API_KEY as string | undefined;

// ─── Simple in-memory cache (avoids re-fetching on component re-renders) ──────
const CACHE = new Map<string, { data: unknown; expiresAt: number }>();
function cacheGet<T>(key: string): T | null {
  const e = CACHE.get(key);
  if (!e || Date.now() > e.expiresAt) { CACHE.delete(key); return null; }
  return e.data as T;
}
function cacheSet<T>(key: string, data: T, ttlMs = 90_000) {
  CACHE.set(key, { data, expiresAt: Date.now() + ttlMs });
}

// ─── Reservoir raw types ───────────────────────────────────────────────────────
interface RPrice {
  currency?: { symbol?: string };
  amount?: { decimal?: number };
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
  floorAsk?: { price?: RPrice | null } | null;
  topBid?: { price?: RPrice | null } | null;
  volume?: { "1day"?: number | null; "7day"?: number | null; "30day"?: number | null } | null;
  volumeChange?: { "1day"?: number | null } | null;
  floorSaleChange?: { "1day"?: number | null; "7day"?: number | null } | null;
  salesCount?: { "1day"?: string | number | null } | null;
  marketCap?: number | null;
}

function num(v: string | number | null | undefined): number | null {
  if (v == null) return null;
  const n = Number(v);
  return isFinite(n) ? n : null;
}

function pct(raw: number | null | undefined): number | null {
  if (raw == null) return null;
  return parseFloat((raw * 100).toFixed(2));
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
  const slug = r.slug ?? r.id ?? "unknown";
  const floorPrice    = r.floorAsk?.price?.amount?.decimal ?? null;
  const floorCurrency = r.floorAsk?.price?.currency?.symbol ?? (floorPrice != null ? "ETH" : null);
  const topOffer      = r.topBid?.price?.amount?.decimal ?? null;
  const volume24h     = r.volume?.["1day"] ?? null;
  const volume7d      = r.volume?.["7day"] ?? null;
  const volume30d     = r.volume?.["30day"] ?? null;
  const sales24h      = num(r.salesCount?.["1day"]);
  const holders       = r.ownerCount ?? null;
  const totalSupply   = num(r.tokenCount);
  const listedCount   = num(r.onSaleCount);
  const floorChange24h = pct(r.floorSaleChange?.["1day"]);
  const marketCapEstimate = r.marketCap ?? (floorPrice && totalSupply ? floorPrice * totalSupply : null);
  const verified = r.openseaVerificationStatus === "verified" || r.openseaVerificationStatus === "approved";
  const marketplaceUrl = `https://opensea.io/collection/${slug}`;

  const base: Omit<NFTCollection, "bubbleScore"> = {
    id: slug, slug, name: r.name ?? slug,
    description: r.description ?? null,
    image: r.image ?? null,
    banner: r.banner ?? null,
    chain: "ethereum",
    floorPrice, floorCurrency,
    floorChange1h: null, floorChange24h, floorChange7d: null, floorChange30d: null,
    volume24h, volume7d, volume30d,
    sales24h, listedCount, totalSupply, holders,
    marketCapEstimate, verified,
    marketplaceUrl, marketplaces: { openSea: marketplaceUrl },
    topOffer,
    dataSource: "reservoir",
  };
  return { ...base, bubbleScore: bubbleScore(base) };
}

async function apiFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const headers: Record<string, string> = { Accept: "application/json" };
  if (API_KEY) headers["x-api-key"] = API_KEY;
  const res = await fetch(url.toString(), { headers });
  if (!res.ok) throw new Error(`Reservoir ${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export async function fetchTrendingCollections(limit = 100): Promise<NFTCollection[]> {
  const key = `trending:${limit}`;
  const cached = cacheGet<NFTCollection[]>(key);
  if (cached) return cached;

  const data = await apiFetch<{ collections: RCollection[] }>("/collections/v7", {
    sortBy: "1DayVolume",
    limit: String(limit),
    normalizeRoyalties: "false",
    useNonFlaggedFloorAsk: "false",
    includeTopBid: "true",
    includeSalesCount: "true",
  });

  const collections = (data.collections ?? []).filter((c) => !c.isSpam).map(normalize);
  cacheSet(key, collections);
  return collections;
}

export async function searchCollections(query: string): Promise<NFTCollection[]> {
  const q = query.toLowerCase().trim();
  const key = `search:${q}`;
  const cached = cacheGet<NFTCollection[]>(key);
  if (cached) return cached;

  try {
    const data = await apiFetch<{ collections: RCollection[] }>("/search/collections/v2", {
      name: q, limit: "20",
    });
    const results = (data.collections ?? []).map(normalize);
    cacheSet(key, results, 30_000);
    return results;
  } catch {
    const all = await fetchTrendingCollections();
    return all.filter((c) => c.name.toLowerCase().includes(q) || c.slug.includes(q));
  }
}
