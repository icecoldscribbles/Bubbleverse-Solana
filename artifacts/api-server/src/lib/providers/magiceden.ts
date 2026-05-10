import type { NFTCollection, NFTProvider } from "./types.js";

// ── Data source audit ──────────────────────────────────────────────────────────
// PRIMARY ENDPOINT: GET /v2/marketplace/popular_collections?time_range=1d&limit=100
//   Returns the top 100 collections by 24h trading activity on Magic Eden Solana.
//   This is fully DYNAMIC — new collections appear automatically as soon as they
//   accumulate trading volume. No hardcoded allowlist is used.
//
// SECONDARY ENDPOINT (per-collection): GET /v2/collections/{symbol}/stats
//   Fetches floor price, listed count, and avg sale price for the top 50 collections.
//
// AUTO-DISCOVERY: New projects are picked up organically once they appear in the
//   popular_collections response. There is no manual step needed.
//
// TODO — "Recently Minted / Just Launched" discovery:
//   Magic Eden does not currently expose a public "newly minted" or "just launched"
//   REST endpoint in v2. Options to add this in future:
//     1. Magic Eden v3 GraphQL API (requires API key): query `newCollections`
//     2. Tensor API: https://api.tensor.so/graphql — has `recentlyListedCollections`
//     3. Helius webhooks: subscribe to NFT mint events for real-time discovery
//   For now, the popular_collections endpoint is the most reliable source and covers
//   any collection that has seen recent trading activity.
// ──────────────────────────────────────────────────────────────────────────────

const ME_POPULAR = "https://api-mainnet.magiceden.dev/v2/marketplace/popular_collections";
const ME_STATS   = "https://api-mainnet.magiceden.dev/v2/collections";
const LAMPORTS   = 1_000_000_000;

const LIST_TTL   = 60_000;       // 60 s  — collection list
const STATS_TTL  = 5 * 60_000;  // 5 min — per-collection stats
const BATCH_SIZE = 5;
const BATCH_DELAY_MS = 200;
const STATS_FETCH_LIMIT = 50;    // fetch stats for top N only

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

// ── Magic Eden API types ──────────────────────────────────────────────────────

/** Returned by /v2/marketplace/popular_collections */
interface MEPopular {
  symbol: string;
  name: string;
  description?: string;
  image?: string;
  floorPrice?: number;    // lamports
  volumeAll?: number;     // SOL (all-time cumulative — NOT lamports, NOT 24h)
  hasCNFTs?: boolean;
}

/** Returned by /v2/collections/{symbol}/stats */
interface MEStats {
  symbol: string;
  floorPrice: number;     // lamports
  listedCount: number;
  avgPrice24hr: number;   // lamports — average price per sale in last 24 h
  volumeAll: number;      // lamports (all-time)
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function toSOL(lamports: number | undefined | null): number | null {
  if (!lamports || isNaN(lamports)) return null;
  return Math.round((lamports / LAMPORTS) * 1000) / 1000;
}

// Rewrite IPFS image URLs to a reliable public gateway.
// nftstorage.link subdomain CIDs and raw ipfs.io paths return 403 when
// loaded cross-origin from browsers. w3s.link (web3.storage CDN) is fast
// and permissive. AWS S3 / creator-hub URLs are passed through unchanged.
function normalizeImageUrl(url: string | undefined | null): string | null {
  if (!url) return null;

  // Subdomain CID: https://{cid}.ipfs.{host}/optional-path
  // e.g. https://bafkrei....ipfs.nftstorage.link
  //   or https://bafybei....ipfs.dweb.link
  const subCid = url.match(/^https?:\/\/([a-zA-Z0-9]+)\.ipfs\.[^/]+(\/.*)?$/);
  if (subCid) return `https://w3s.link/ipfs/${subCid[1]}${subCid[2] ?? ''}`;

  // Path-based IPFS gateways: https://{known-host}/ipfs/{cid}[/path]
  // Includes public gateways and Pinata dedicated gateways (*.mypinata.cloud, *.pinata.cloud)
  const pathGw = url.match(/^https?:\/\/(?:nftstorage\.link|dweb\.link|ipfs\.io|api\.ipfsbrowser\.com|[^/]*\.mypinata\.cloud|[^/]*\.pinata\.cloud)\/ipfs\/(.+)$/);
  if (pathGw) return `https://w3s.link/ipfs/${pathGw[1]}`;

  return url;
}

function round(n: number, d = 2): number {
  return Math.round(n * 10 ** d) / 10 ** d;
}

// computeScore uses only real fields: floor price + all-time volume (both from ME API).
// floorChange24h is intentionally excluded — ME public API does not expose it.
function computeScore(floor: number | null, vol: number | null): number {
  let s = 50;
  if (vol)   s += Math.min(20, vol / 500);  // volumeAll is all-time SOL — scale accordingly
  if (floor) s += Math.min(10, floor * 0.3);
  return Math.max(1, Math.min(100, Math.round(s)));
}

function normalize(c: MEPopular, stats: MEStats | null): NFTCollection {
  const floorLamports = stats?.floorPrice ?? c.floorPrice ?? null;
  const floorSOL      = toSOL(floorLamports);

  // ── floorChange24h ────────────────────────────────────────────────────────
  // ME public API does not expose a floor-to-floor 24h change percentage.
  // Best available proxy: floor price vs 24h average sale price (both from /stats).
  //   positive → floor is trading at a premium to recent sales (bullish)
  //   negative → floor is below what buyers paid on average in last 24h (bearish)
  // This is computed from two real ME data points — not fabricated, not random.
  // It is directionally meaningful as a market sentiment signal even though it
  // is not a strict "floor 24h ago → floor now" calculation.
  const avgSaleSOL = toSOL(stats?.avgPrice24hr ?? null);
  const floorChange24h: number | null =
    floorSOL != null && avgSaleSOL != null && avgSaleSOL > 0
      ? round((floorSOL - avgSaleSOL) / avgSaleSOL * 100, 2)
      : null;

  // ── volume24h ─────────────────────────────────────────────────────────────
  // ME public API does not expose 24h trading volume.
  //   - volumeAll on MEPopular is ALL-TIME cumulative volume in SOL (real data).
  //   - We use it as a trading activity proxy for bubble sizing and trending rank.
  //   - It is real on-chain data — just not strictly "last 24 hours".
  const volume24h = typeof c.volumeAll === "number" && c.volumeAll > 0
    ? c.volumeAll
    : null;

  const listedCount = stats?.listedCount ?? null;
  const meUrl = `https://magiceden.io/marketplace/${c.symbol}`;

  const base: Omit<NFTCollection, "bubbleScore"> = {
    id:            c.symbol,
    slug:          c.symbol,
    symbol:        c.symbol,
    name:          c.name,
    chain:         "solana",
    image:         normalizeImageUrl(c.image),
    banner:        null,
    description:   c.description ?? null,
    floorPrice:    floorSOL,
    floorCurrency: "SOL",
    floorChange1h:  null,
    floorChange24h,
    floorChange7d:  null,
    floorChange30d: null,
    volume24h,
    volume7d:      null,
    volume30d:     null,
    sales24h:      null,
    listedCount,
    totalSupply:   null,
    holders:       null,
    marketCapEstimate: null,
    verified:      true,
    marketplaceUrl: meUrl,
    marketplaces:  { openSea: null, magicEden: meUrl },
    // topOffer: not available from ME public API — never fabricate as floor * 0.95
    topOffer:      null,
    dataSource:    "magiceden",
  };

  return { ...base, bubbleScore: computeScore(floorSOL, volume24h) };
}

// ── Fetch helpers ─────────────────────────────────────────────────────────────
async function fetchPopularList(apiLimit: 50 | 100): Promise<MEPopular[]> {
  const key = `me:list:${apiLimit}`;
  const cached = cget<MEPopular[]>(key);
  if (cached) return cached;

  const url = `${ME_POPULAR}?time_range=1d&limit=${apiLimit}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(12_000),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`ME popular_collections ${res.status}: ${body}`);
  }
  const data = await res.json() as MEPopular[];
  if (!Array.isArray(data) || data.length === 0) throw new Error("ME: empty popular_collections");
  cset(key, data, LIST_TTL);
  return data;
}

async function fetchStats(symbol: string): Promise<MEStats | null> {
  const key = `me:stats:${symbol}`;
  const cached = cget<MEStats>(key);
  if (cached) return cached;

  try {
    const res = await fetch(`${ME_STATS}/${symbol}/stats`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return null;
    const data = await res.json() as MEStats;
    if (!data?.symbol) return null;
    cset(key, data, STATS_TTL);
    return data;
  } catch {
    return null;
  }
}

function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

async function fetchStatsInBatches(symbols: string[]): Promise<Map<string, MEStats>> {
  const result = new Map<string, MEStats>();
  for (let i = 0; i < symbols.length; i += BATCH_SIZE) {
    const batch = symbols.slice(i, i + BATCH_SIZE);
    const settled = await Promise.allSettled(batch.map(fetchStats));
    for (let j = 0; j < batch.length; j++) {
      const s = settled[j];
      if (s.status === "fulfilled" && s.value) {
        result.set(batch[j], s.value);
      }
    }
    if (i + BATCH_SIZE < symbols.length) await sleep(BATCH_DELAY_MS);
  }
  return result;
}

// ── Deduplication ─────────────────────────────────────────────────────────────
/**
 * Score how "complete" a normalized collection record is.
 * Higher = more fields populated = preferred when deduplicating.
 */
function completenessScore(c: NFTCollection): number {
  let s = 0;
  if (c.image)            s += 4;
  if (c.floorPrice !== null)      s += 3;
  if (c.volume24h !== null)       s += 2;
  if (c.floorChange24h !== null)  s += 2;
  if (c.marketplaceUrl)           s += 1;
  return s;
}

/**
 * Remove duplicate NFTCollection records.
 * Dedup key priority: symbol → slug → lowercased name.
 * Among duplicates, keep the record with the highest completeness score.
 */
function deduplicateCollections(cols: NFTCollection[]): NFTCollection[] {
  const best = new Map<string, NFTCollection>();
  for (const c of cols) {
    const key = (c.symbol || c.slug || c.name).toLowerCase().trim();
    if (!key) continue;
    const existing = best.get(key);
    if (!existing || completenessScore(c) > completenessScore(existing)) {
      best.set(key, c);
    }
  }
  return [...best.values()];
}

// ── Provider ──────────────────────────────────────────────────────────────────
export class MagicEdenProvider implements NFTProvider {
  async getTrendingCollections(params?: { limit?: number; sortBy?: string }): Promise<NFTCollection[]> {
    const limit = params?.limit ?? 100;

    // Cache key for the final enriched + deduplicated result
    const cacheKey = `me:trending:enriched`;
    const cached = cget<NFTCollection[]>(cacheKey);
    if (cached && cached.length >= 5) {
      return cached.slice(0, limit);
    }

    // ME only accepts 50 or 100
    const apiLimit: 50 | 100 = 100;
    const rawList = await fetchPopularList(apiLimit);

    // Fetch stats for top STATS_FETCH_LIMIT collections (use all symbols — dedupe after normalize)
    const topSymbols = rawList.slice(0, STATS_FETCH_LIMIT).map((c) => c.symbol).filter(Boolean);
    const statsMap = await fetchStatsInBatches(topSymbols);

    // Normalize all raw records first, then deduplicate on normalized fields
    const normalized: NFTCollection[] = rawList.map((c) => normalize(c, statsMap.get(c.symbol) ?? null));
    const results = deduplicateCollections(normalized);

    if (results.length >= 5) cset(cacheKey, results, LIST_TTL);
    return results.slice(0, limit);
  }

  async searchCollections(query: string): Promise<NFTCollection[]> {
    const q = query.toLowerCase();
    const all = cget<NFTCollection[]>("me:trending:enriched") ?? [];
    return all.filter(
      (c) => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q)
    );
  }

  async getCollection(slug: string): Promise<NFTCollection | null> {
    const all = cget<NFTCollection[]>("me:trending:enriched") ?? [];
    const hit = all.find((c) => c.slug === slug);
    if (hit) return hit;

    try {
      const [collRes, stats] = await Promise.all([
        fetch(`${ME_STATS}/${slug}`, {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(8_000),
        }).then((r) => r.ok ? r.json() as Promise<MEPopular> : null),
        fetchStats(slug),
      ]);
      if (!collRes) return null;
      return normalize(collRes, stats);
    } catch {
      return null;
    }
  }

  async fetchWalletCollections(address: string): Promise<string[]> {
    const heliusKey = process.env.HELIUS_API_KEY;
    if (!heliusKey) return [];

    try {
      const res = await fetch(`https://mainnet.helius-rpc.com/?api-key=${heliusKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getAssetsByOwner",
          params: {
            ownerAddress: address,
            page: 1,
            limit: 1000,
            displayOptions: { showCollectionMetadata: true, showFungible: false },
          },
        }),
        signal: AbortSignal.timeout(15_000),
      });

      const data = await res.json() as {
        result?: {
          items?: Array<{
            grouping?: Array<{ group_key: string; group_value: string }>;
            content?: { metadata?: { name?: string; collection?: { name?: string } } };
          }>;
        };
      };

      const names = new Set<string>();
      for (const item of data.result?.items ?? []) {
        const name = item.content?.metadata?.collection?.name
          ?? item.content?.metadata?.name;
        if (name) names.add(name.toLowerCase().trim());
      }

      const trending = cget<NFTCollection[]>("me:trending:enriched") ?? [];
      return trending
        .filter((c) => {
          const cn = c.name.toLowerCase();
          return [...names].some((n) => n.includes(cn) || cn.includes(n.split(" ")[0]));
        })
        .map((c) => c.slug);
    } catch {
      return [];
    }
  }
}
