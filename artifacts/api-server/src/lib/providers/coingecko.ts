import type { NFTCollection, NFTProvider } from "./types.js";

const CG_PRO_BASE  = "https://pro-api.coingecko.com/api/v3";
const CG_FREE_BASE = "https://api.coingecko.com/api/v3";
const LIST_TTL     = 90_000;  // 90 s (CG rate limits are tighter)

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

// ── CoinGecko API types ───────────────────────────────────────────────────────

interface CGNftMarket {
  id:                  string;
  contract_address?:   string | null;
  asset_platform_id?:  string;
  name:                string;
  symbol?:             string | null;
  image?:              { small?: string; thumb?: string } | null;
  description?:        string | null;
  native_currency?:    string;

  // v3 markets endpoint fields
  floor_price_native?:  number | null;   // SOL
  h24_volume_native?:   number | null;   // SOL
  floor_price_24h_percentage_change?: number | null;  // %
  number_of_unique_addresses?: number | null;
  total_supply?: number | null;
  h24_sales?: number | null;

  // Alternative field names in some API versions
  floor_price?: { native_currency?: number | null } | null;
  volume_24h?:  { native_currency?: number | null } | null;
  floor_price_24h_percentage_change_obj?: { native_currency?: number | null } | null;
  "floor_price_24h_%_change"?: number | null;
  market_cap?: { native_currency?: number | null } | null;
  one_day_sales?: number | null;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function resolveFloor(c: CGNftMarket): number | null {
  const v = c.floor_price_native ?? c.floor_price?.native_currency ?? null;
  return v != null && isFinite(v) && v > 0 ? Math.round(v * 1000) / 1000 : null;
}

function resolveVolume(c: CGNftMarket): number | null {
  const v = c.h24_volume_native ?? c.volume_24h?.native_currency ?? null;
  return v != null && isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : null;
}

function resolveChange(c: CGNftMarket): number | null {
  const v = c.floor_price_24h_percentage_change ??
            c["floor_price_24h_%_change"] ??
            c.floor_price_24h_percentage_change_obj?.native_currency ??
            null;
  return v != null && isFinite(v) ? Math.round(v * 100) / 100 : null;
}

function normalize(c: CGNftMarket): NFTCollection {
  const slug    = c.id;
  const cgUrl   = `https://www.coingecko.com/en/nft/${slug}`;
  const meSlug  = c.contract_address ?? slug;
  const meUrl   = `https://magiceden.io/marketplace/${meSlug}`;

  const floorSOL  = resolveFloor(c);
  const vol24h    = resolveVolume(c);
  const chg24h    = resolveChange(c);
  const supply    = c.total_supply ?? null;
  const holders   = c.number_of_unique_addresses ?? null;
  const sales24h  = c.h24_sales ?? c.one_day_sales ?? null;
  const img       = c.image?.small ?? c.image?.thumb ?? null;

  return {
    id:                slug,
    slug,
    symbol:            c.symbol ?? null,
    collectionAddress: c.contract_address ?? null,
    name:              c.name,
    chain:             "solana",
    image:             img,
    banner:            null,
    description:       c.description ?? null,
    floorPrice:        floorSOL,
    floorCurrency:     "SOL",
    floorChange1h:     null,
    floorChange24h:    chg24h,
    floorChange7d:     null,
    floorChange30d:    null,
    volume24h:         vol24h,
    volume7d:          null,
    volume30d:         null,
    sales24h:          typeof sales24h === "number" ? sales24h : null,
    listedCount:       null,
    totalSupply:       typeof supply === "number" ? supply : null,
    holders:           typeof holders === "number" ? holders : null,
    marketCapEstimate: floorSOL && typeof supply === "number" ? Math.round(floorSOL * supply * 100) / 100 : null,
    verified:          true,
    topOffer:          null,
    marketplaceUrl:    cgUrl,
    marketplaces:      { magicEden: meUrl },
    bubbleScore:       null,
    dataSource:        "coingecko",
  };
}

// ── Provider ──────────────────────────────────────────────────────────────────

export class CoinGeckoProvider implements NFTProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async fetchMarkets(limit: number): Promise<CGNftMarket[]> {
    const ckey   = `cg:markets:${limit}`;
    const cached = cget<CGNftMarket[]>(ckey);
    if (cached) return cached;

    const params = new URLSearchParams({
      asset_platform_id: "solana",
      order:             "h24_volume_native_desc",
      per_page:          String(Math.min(limit, 100)),
      page:              "1",
    });

    // Try Pro API first, fall back to free (demo) API
    const attempts: { base: string; headerKey: string }[] = [
      { base: CG_PRO_BASE,  headerKey: "x-cg-pro-api-key"  },
      { base: CG_FREE_BASE, headerKey: "x-cg-demo-api-key" },
    ];

    let lastErr: Error | null = null;
    for (const { base, headerKey } of attempts) {
      try {
        const url = `${base}/nfts/markets?${params}`;
        const res = await fetch(url, {
          headers:  { [headerKey]: this.apiKey, "Accept": "application/json" },
          signal:   AbortSignal.timeout(20_000),
        });
        if (!res.ok) {
          lastErr = new Error(`CoinGecko API ${res.status}: ${res.statusText}`);
          continue;
        }
        const data = await res.json() as CGNftMarket[];
        if (!Array.isArray(data)) throw new Error("CoinGecko: unexpected response shape");
        cset(ckey, data, LIST_TTL);
        return data;
      } catch (e) {
        lastErr = e instanceof Error ? e : new Error(String(e));
      }
    }
    throw lastErr ?? new Error("CoinGecko: all attempts failed");
  }

  async getTrendingCollections(params?: { limit?: number; sortBy?: string }): Promise<NFTCollection[]> {
    const limit = Math.min(params?.limit ?? 100, 200);
    const items = await this.fetchMarkets(limit);
    const collections = items
      .filter((c) => c.id && c.name)
      .map(normalize);
    return this.applySortBy(collections, params?.sortBy);
  }

  private applySortBy(cols: NFTCollection[], sortBy?: string): NFTCollection[] {
    if (!sortBy || sortBy === "volume24h") return cols;
    const out = [...cols];
    if (sortBy === "gainers")    return out.filter(c => (c.floorChange24h ?? 0) > 0).sort((a, b) => (b.floorChange24h ?? -999) - (a.floorChange24h ?? -999));
    if (sortBy === "losers")     return out.filter(c => (c.floorChange24h ?? 0) < 0).sort((a, b) => (a.floorChange24h ?? 999)  - (b.floorChange24h ?? 999));
    if (sortBy === "floorPrice") return out.sort((a, b) => (b.floorPrice ?? 0) - (a.floorPrice ?? 0));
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
