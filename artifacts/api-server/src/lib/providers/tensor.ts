import type { NFTCollection, NFTProvider } from "./types.js";

const TENSOR_BASE = "https://api.mainnet.tensordev.io/api/v1";
const LAMPORTS    = 1_000_000_000;
const LIST_TTL    = 60_000;       // 60 s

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

// ── Tensor API types ──────────────────────────────────────────────────────────

interface TensorStatsV2 {
  buyNowPrice?:  string | number | null; // lamports — current floor
  sellNowPrice?: string | number | null; // lamports — best bid / top offer
  volume1d?:     string | number | null; // lamports — 24 h volume
  volume7d?:     string | number | null; // lamports
  volume30d?:    string | number | null; // lamports
  pctChg1d?:     number | null;          // % change 24 h
  pctChg7d?:     number | null;          // % change 7 d
  pctChg30d?:    number | null;
  numListed?:    number | null;
  numMints?:     number | null;
}

interface TensorCollection {
  collId:     string;
  name:       string;
  imageUri?:  string | null;
  numMints?:  number | null;
  statsV2?:   TensorStatsV2 | null;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function toSOL(val?: string | number | null): number | null {
  if (val == null) return null;
  const n = typeof val === "string" ? parseFloat(val) : val;
  if (!isFinite(n) || n <= 0) return null;
  return Math.round((n / LAMPORTS) * 1000) / 1000;
}

// Rewrite IPFS image URLs to a reliable public gateway.
function normalizeImageUrl(url?: string | null): string | null {
  if (!url) return null;

  // Subdomain CID: https://{cid}.ipfs.{host}/…
  const subCid = url.match(/^https?:\/\/([a-zA-Z0-9]+)\.ipfs\.[^/]+(\/.*)?$/);
  if (subCid) return `https://w3s.link/ipfs/${subCid[1]}${subCid[2] ?? ""}`;

  // Path-based IPFS gateways (includes *.mypinata.cloud, *.pinata.cloud, etc.)
  const pathGw = url.match(
    /^https?:\/\/(?:nftstorage\.link|dweb\.link|ipfs\.io|api\.ipfsbrowser\.com|[^/]*\.mypinata\.cloud|[^/]*\.pinata\.cloud)\/ipfs\/(.+)$/
  );
  if (pathGw) return `https://w3s.link/ipfs/${pathGw[1]}`;

  return url;
}

function normalize(c: TensorCollection): NFTCollection {
  const s       = c.statsV2 ?? {};
  const tensorUrl = `https://www.tensor.trade/trade/${c.collId}`;
  const meUrl     = `https://magiceden.io/marketplace/${c.collId}`;

  const floorSOL     = toSOL(s.buyNowPrice);
  const topOfferSOL  = toSOL(s.sellNowPrice);
  const volume1dSOL  = toSOL(s.volume1d);
  const volume7dSOL  = toSOL(s.volume7d);
  const volume30dSOL = toSOL(s.volume30d);
  const pctChg1d     = typeof s.pctChg1d  === "number" ? s.pctChg1d  : null;
  const pctChg7d     = typeof s.pctChg7d  === "number" ? s.pctChg7d  : null;
  const pctChg30d    = typeof s.pctChg30d === "number" ? s.pctChg30d : null;
  const listedCount  = typeof s.numListed === "number" ? s.numListed : null;
  const totalSupply  = c.numMints ?? (typeof s.numMints === "number" ? s.numMints : null);

  return {
    id:                c.collId,
    slug:              c.collId,
    symbol:            null,
    collectionAddress: c.collId,
    name:              c.name,
    chain:             "solana",
    image:             normalizeImageUrl(c.imageUri),
    banner:            null,
    description:       null,
    floorPrice:        floorSOL,
    floorCurrency:     "SOL",
    floorChange1h:     null,
    floorChange24h:    pctChg1d,
    floorChange7d:     pctChg7d,
    floorChange30d:    pctChg30d,
    volume24h:         volume1dSOL,
    volume7d:          volume7dSOL,
    volume30d:         volume30dSOL,
    sales24h:          null,
    listedCount,
    totalSupply,
    holders:           null,
    marketCapEstimate: floorSOL && totalSupply ? Math.round(floorSOL * totalSupply * 100) / 100 : null,
    verified:          true,
    topOffer:          topOfferSOL,
    marketplaceUrl:    tensorUrl,
    marketplaces:      { magicEden: meUrl, tensor: tensorUrl },
    bubbleScore:       null,
    dataSource:        "tensor",
  };
}

// ── Provider ──────────────────────────────────────────────────────────────────

export class TensorProvider implements NFTProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getTrendingCollections(params?: { limit?: number; sortBy?: string }): Promise<NFTCollection[]> {
    const limit  = Math.min(params?.limit ?? 100, 200);
    const ckey   = `tensor:list:${limit}`;
    const cached = cget<NFTCollection[]>(ckey);
    if (cached) return this.applySortBy(cached, params?.sortBy);

    const url = `${TENSOR_BASE}/collections?sortBy=statsV2_volume1d_desc&limit=${limit}`;
    const res = await fetch(url, {
      headers:  { "X-TENSOR-API-KEY": this.apiKey, "Accept": "application/json" },
      signal:   AbortSignal.timeout(20_000),
    });

    if (!res.ok) throw new Error(`Tensor API ${res.status}: ${res.statusText}`);

    const raw = await res.json() as TensorCollection[] | { collections?: TensorCollection[] };
    const items: TensorCollection[] = Array.isArray(raw) ? raw : (raw.collections ?? []);

    const collections = items
      .filter((c) => c.collId && c.name)
      .map(normalize);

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
    return all.filter((c) => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q));
  }

  async getCollection(slug: string): Promise<NFTCollection | null> {
    const all = await this.getTrendingCollections({ limit: 200 });
    return all.find((c) => c.slug === slug || c.id === slug) ?? null;
  }
}
