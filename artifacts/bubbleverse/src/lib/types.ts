export type NFTChain = "ethereum" | "base" | "polygon" | "arbitrum" | "optimism" | "avalanche" | "solana" | "bitcoin" | "other";

export interface NFTCollection {
  id: string;
  name: string;
  slug: string;
  chain: NFTChain;
  image: string | null;
  banner: string | null;
  description: string | null;
  floorPrice: number | null;
  floorCurrency: string | null;
  floorChange24h: number | null;
  volume24h: number | null;
  volume7d: number | null;
  volume30d: number | null;
  sales24h: number | null;
  listedCount: number | null;
  totalSupply: number | null;
  holders: number | null;
  marketCapEstimate: number | null;
  verified: boolean;
  marketplaceUrl: string | null;
  marketplaces: { openSea: string | null; magicEden?: string | null; };
  bubbleScore: number | null;
  topOffer?: number | null;
  dataSource: "opensea" | "reservoir" | "coingecko" | "mock";
}
