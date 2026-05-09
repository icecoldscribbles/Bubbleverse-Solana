import type { NFTCollection, NFTProvider } from "./types.js";

// ── Orbis Public API provider ──────────────────────────────────────────────────
// Docs: https://www.orbisonsol.io/marketplace/developer
// Base: https://www.orbisonsol.io/api/mp-public
//
// All endpoints use the `action` query param.  API key sent via X-API-Key header.
//
// Endpoints used:
//   ?action=collections          → all collections with stats (floor, vol, listed…)
//   ?action=collection&id=…      → single collection detail
//
// Wallet NFT holdings use the Orbis Helius-proxy endpoint:
//   POST /api/helius-proxy   (same X-API-Key, Helius DAS getAssetsByOwner)
//
// Magic Eden is NOT used for data — only as an outbound Buy link in the frontend.
// ──────────────────────────────────────────────────────────────────────────────

const ORBIS_BASE    = "https://www.orbisonsol.io/api/mp-public";
const ORBIS_RPC     = "https://www.orbisonsol.io/api/helius-proxy";
const LIST_TTL      = 60_000;       // 60 s — full collection list
const SINGLE_TTL    = 5 * 60_000;  // 5 min — per-collection detail

// ── TTL cache ──────────────────────────────────────────────────────────────────
type CacheEntry<T> = { data: T; expires: number };
const _cache = new Map<string, CacheEntry<unknown>>();

function cget<T>(key: string): T | null {
  const e = _cache.get(key);
  return e && Date.now() < e.expires ? (e.data as T) : null;
}
function cset<T>(key: string, data: T, ttl = LIST_TTL) {
  _cache.set(key, { data, expires: Date.now() + ttl });
}

// ── Orbis API response types ───────────────────────────────────────────────────

interface OrbisCollectionStats {
  floorPrice:  number | null;
  topOffer:    number | null;
  volume24h:   number | null;
  volumeAll:   number | null;
  listed:      number | null;
  supply:      number | null;
  owners:      number | null;
  marketCap?:  number | null;
  sales24h?:   number | null;
}

interface OrbisCollection {
  id:                string;
  name:              string;
  pathname:          string;
  collectionAddress: string | null;
  logo?:             string | null;
  banner?:           string | null;
  description?:      string | null;
  stats?:            OrbisCollectionStats;
}

interface OrbisListResponse {
  success: boolean;
  data:    OrbisCollection[];
  meta?:   { timestamp?: number; source?: string; count?: number };
}

interface OrbisDetailResponse {
  success: boolean;
  data:    OrbisCollection;
  meta?:   { timestamp?: number; source?: string };
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function round(n: number, d = 3): number {
  return Math.round(n * 10 ** d) / 10 ** d;
}

function computeScore(
  floor:  number | null,
  vol:    number | null,
  change: number | null,
): number {
  let s = 50;
  if (vol)    s += Math.min(20, vol / 5);
  if (change) s += change * 1.5;
  if (floor)  s += Math.min(10, floor * 0.3);
  return Math.max(1, Math.min(100, Math.round(s)));
}

function orbisUrl(collection: OrbisCollection): string {
  return `https://www.orbisonsol.io/marketplace/${collection.pathname}`;
}

function normalize(c: OrbisCollection): NFTCollection {
  const stats       = c.stats;
  const floor       = stats?.floorPrice ?? null;
  const topOffer    = stats?.topOffer   ?? null;
  const vol24h      = stats?.volume24h  ?? null;
  const listed      = stats?.listed     ?? null;
  const supply      = stats?.supply     ?? null;
  const owners      = stats?.owners     ?? null;
  const sales24h    = stats?.sales24h   ?? null;
  const marketCap   = stats?.marketCap  ?? (floor && supply ? round(floor * supply) : null);

  // floorChange24h: Orbis does not return a direct % change field.
  // We leave it null here; the enrichment step will backfill from activity
  // if we ever add that.  The bubble canvas handles null gracefully.
  const floorChange24h: number | null = null;

  // Outbound buy link always points to Magic Eden (referral only, not data source)
  const addr = c.collectionAddress;
  const meUrl = addr
    ? `https://magiceden.io/marketplace/${addr}`
    : `https://magiceden.io/collections/solana?search=${encodeURIComponent(c.name)}`;

  return {
    id:                c.id,
    slug:              c.pathname,
    symbol:            c.collectionAddress ?? c.pathname,
    name:              c.name,
    chain:             "solana",
    image:             c.logo ?? null,
    banner:            c.banner ?? null,
    description:       c.description ?? null,
    floorPrice:        floor,
    floorCurrency:     "SOL",
    floorChange1h:     null,
    floorChange24h,
    floorChange7d:     null,
    floorChange30d:    null,
    volume24h:         vol24h,
    volume7d:          null,
    volume30d:         stats?.volumeAll ?? null,
    sales24h,
    listedCount:       listed,
    totalSupply:       supply,
    holders:           owners,
    marketCapEstimate: marketCap,
    verified:          true,
    marketplaceUrl:    orbisUrl(c),
    marketplaces:      { magicEden: meUrl },
    topOffer,
    bubbleScore:       computeScore(floor, vol24h, floorChange24h),
    dataSource:        "orbis",
  };
}

// ── Fetch helpers ──────────────────────────────────────────────────────────────

function authHeader(apiKey: string): Record<string, string> {
  return {
    "Accept":    "application/json",
    "X-API-Key": apiKey,
  };
}

async function fetchCollectionList(apiKey: string): Promise<NFTCollection[]> {
  const cacheKey = "orbis:collections";
  const cached = cget<NFTCollection[]>(cacheKey);
  if (cached && cached.length > 0) return cached;

  const url = `${ORBIS_BASE}?action=collections`;
  const res = await fetch(url, {
    headers: authHeader(apiKey),
    signal:  AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Orbis collections ${res.status}: ${body}`);
  }

  const json = (await res.json()) as OrbisListResponse;
  if (!json.success || !Array.isArray(json.data)) {
    throw new Error("Orbis: unexpected collections response");
  }

  const normalized = json.data.map(normalize);
  if (normalized.length > 0) cset(cacheKey, normalized, LIST_TTL);
  return normalized;
}

async function fetchSingleCollection(
  apiKey: string,
  id: string,
): Promise<NFTCollection | null> {
  const cacheKey = `orbis:col:${id}`;
  const cached = cget<NFTCollection>(cacheKey);
  if (cached) return cached;

  try {
    const url = `${ORBIS_BASE}?action=collection&id=${encodeURIComponent(id)}`;
    const res = await fetch(url, {
      headers: authHeader(apiKey),
      signal:  AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as OrbisDetailResponse;
    if (!json.success || !json.data) return null;
    const col = normalize(json.data);
    cset(cacheKey, col, SINGLE_TTL);
    return col;
  } catch {
    return null;
  }
}

// ── getAssetsByOwner via Orbis Helius proxy ────────────────────────────────────
// Uses the same ORBIS_API_KEY — no separate HELIUS_API_KEY needed.

export interface HeliusAsset {
  id:           string;
  content?:     {
    metadata?: {
      name?:        string;
      symbol?:      string;
      collection?:  { name?: string; family?: string };
    };
    links?: { image?: string };
  };
  grouping?:    Array<{
    group_key:  string;
    group_value: string;
    collection_metadata?: { name?: string; symbol?: string; image?: string };
  }>;
  compression?: { compressed?: boolean };
  ownership?:   { owner?: string };
  burnt?:       boolean;
}

export async function fetchWalletAssets(
  apiKey:  string,
  wallet:  string,
): Promise<HeliusAsset[]> {
  const res = await fetch(ORBIS_RPC, {
    method:  "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key":    apiKey,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id:      1,
      method:  "getAssetsByOwner",
      params:  {
        ownerAddress:   wallet,
        page:           1,
        limit:          1000,
        displayOptions: {
          showCollectionMetadata: true,
          showFungible:           false,
          showNativeBalance:      false,
        },
      },
    }),
    signal: AbortSignal.timeout(20_000),
  });

  if (!res.ok) throw new Error(`Orbis RPC ${res.status}`);

  const json = (await res.json()) as {
    result?: { items?: HeliusAsset[]; total?: number };
    error?:  { message?: string };
  };

  if (json.error) throw new Error(`Orbis RPC error: ${json.error.message}`);
  return json.result?.items ?? [];
}

// Export the cached collection list so the wallet route can cross-reference it
export function getCachedCollections(): NFTCollection[] {
  return cget<NFTCollection[]>("orbis:collections") ?? [];
}

// ── OrbisProvider ─────────────────────────────────────────────────────────────

export class OrbisProvider implements NFTProvider {
  constructor(private readonly apiKey: string) {}

  async getTrendingCollections(params?: {
    limit?: number;
    sortBy?: string;
  }): Promise<NFTCollection[]> {
    const limit  = params?.limit  ?? 100;
    const sortBy = params?.sortBy ?? "volume24h";

    const all = await fetchCollectionList(this.apiKey);

    let arr = [...all];

    switch (sortBy) {
      case "gainers":
        arr = arr.filter((c) => (c.floorChange24h ?? 0) > 0);
        arr.sort((a, b) => (b.floorChange24h ?? 0) - (a.floorChange24h ?? 0));
        break;
      case "losers":
        arr = arr.filter((c) => (c.floorChange24h ?? 0) < 0);
        arr.sort((a, b) => (a.floorChange24h ?? 0) - (b.floorChange24h ?? 0));
        break;
      case "floorPrice":
        arr.sort((a, b) => (b.floorPrice ?? 0) - (a.floorPrice ?? 0));
        break;
      case "listedCount":
        arr.sort((a, b) => (b.listedCount ?? 0) - (a.listedCount ?? 0));
        break;
      default:
        // volume24h (trending)
        arr.sort((a, b) => (b.volume24h ?? 0) - (a.volume24h ?? 0));
    }

    return arr.slice(0, limit);
  }

  async searchCollections(query: string): Promise<NFTCollection[]> {
    const q   = query.toLowerCase();
    const all = await fetchCollectionList(this.apiKey).catch(() => getCachedCollections());
    return all.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        (c.symbol ?? "").toLowerCase().includes(q),
    );
  }

  async getCollection(slug: string): Promise<NFTCollection | null> {
    // Try cache first
    const all = getCachedCollections();
    const hit  = all.find((c) => c.slug === slug || c.id === slug);
    if (hit) return hit;

    // Fall back to single-collection fetch (by id or pathname)
    return fetchSingleCollection(this.apiKey, slug);
  }
}
