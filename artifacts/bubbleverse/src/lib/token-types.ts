export type TokenSource = "coingecko" | "mock";

export interface TokenAsset {
  id: string;
  symbol: string;
  name: string;
  image: string | null;
  priceUsd: number | null;
  marketCapUsd: number | null;
  fdvUsd: number | null;
  volume24hUsd: number | null;
  change24hPercent: number | null;
  liquidityUsd: number | null;
  source: TokenSource;
}

export interface TokenTrendingResponse {
  tokens: TokenAsset[];
  source: TokenSource;
}
