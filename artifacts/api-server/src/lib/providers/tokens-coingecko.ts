import type { TokenAsset } from "./tokens-types.js";

const CG_BASE = "https://api.coingecko.com/api/v3";
const TTL_MS = 60_000;

type CacheEntry<T> = { data: T; expires: number };
const cache = new Map<string, CacheEntry<unknown>>();

function cget<T>(key: string): T | null {
  const e = cache.get(key);
  return e && Date.now() < e.expires ? (e.data as T) : null;
}
function cset<T>(key: string, data: T, ttl = TTL_MS) {
  cache.set(key, { data, expires: Date.now() + ttl });
}

interface CGMarketCoin {
  id: string;
  symbol: string;
  name: string;
  image: string | null;
  current_price: number | null;
  market_cap: number | null;
  fully_diluted_valuation: number | null;
  total_volume: number | null;
  price_change_percentage_24h: number | null;
  circulating_supply: number | null;
  total_supply: number | null;
}

export async function fetchSolanaTokens(limit = 50): Promise<TokenAsset[]> {
  const key = `solana-tokens-${limit}`;
  const cached = cget<TokenAsset[]>(key);
  if (cached) return cached;

  const url =
    `${CG_BASE}/coins/markets` +
    `?vs_currency=usd` +
    `&category=solana-ecosystem` +
    `&order=market_cap_desc` +
    `&per_page=${Math.min(limit, 100)}` +
    `&page=1` +
    `&price_change_percentage=24h`;

  const res = await fetch(url, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`CoinGecko ${res.status}`);
  }
  const json = (await res.json()) as CGMarketCoin[];

  const tokens: TokenAsset[] = json
    .filter((c) => c && c.id && c.symbol)
    .map((c) => ({
      id: c.id,
      symbol: c.symbol.toUpperCase(),
      name: c.name,
      image: c.image,
      priceUsd: c.current_price ?? null,
      marketCapUsd: c.market_cap ?? null,
      fdvUsd: c.fully_diluted_valuation ?? c.market_cap ?? null,
      volume24hUsd: c.total_volume ?? null,
      change24hPercent: c.price_change_percentage_24h ?? null,
      liquidityUsd: null,
      source: "coingecko" as const,
    }));

  cset(key, tokens);
  return tokens;
}
