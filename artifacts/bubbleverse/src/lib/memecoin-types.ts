export type MemeCoinSource = "dexscreener" | "mock";

export interface MemeCoin {
  name: string;
  symbol: string;
  mint: string;
  logoURI: string | null;
  priceUsd: number | null;
  priceChange1h: number | null;
  priceChange24h: number | null;
  priceChange7d: number | null;
  volume24h: number | null;
  marketCap: number | null;
  liquidity: number | null;
  holders: number | null;
  tradeUrl: string;
  pairUrl: string | null;
  source: MemeCoinSource;
}

export interface MemeCoinsResponse {
  memecoins: MemeCoin[];
  source: MemeCoinSource;
}
