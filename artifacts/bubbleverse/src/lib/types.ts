export type NFTChain =
  | "solana"
  | "ethereum"
  | "base"
  | "polygon"
  | "arbitrum"
  | "optimism"
  | "avalanche"
  | "bitcoin"
  | "other";

export type DataSource =
  | "tensor"
  | "coingecko"
  | "orbis"
  | "magiceden"
  | "mock"
  | "unavailable";

export interface NFTCollection {
  id: string;
  name: string;
  slug: string;
  symbol: string | null;
  collectionAddress?: string | null;  // on-chain collection address
  chain: NFTChain;
  image: string | null;
  banner: string | null;
  description: string | null;
  floorPrice: number | null;          // current floor in SOL — never timeframe-scoped
  floorCurrency: string | null;
  floorChange1h: number | null;       // % change over 1 h
  floorChange24h: number | null;      // % change over 24 h
  floorChange7d: number | null;       // % change over 7 d
  floorChange30d: number | null;      // % change over 30 d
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
  marketplaces: {
    openSea?: string | null;
    magicEden?: string | null;
    tensor?: string | null;
    blur?: string | null;
  };
  bubbleScore: number | null;
  topOffer?: number | null;
  dataSource: DataSource;
  // Portfolio mode — only set when displaying a wallet's owned collection
  ownedNftCount?: number;
}

// ── Wallet / Portfolio types ───────────────────────────────────────────────────

export interface WalletNft {
  mint: string;
  name: string;
  image: string | null;
  collectionName: string | null;
  collectionAddress: string | null;
  symbol: string | null;
  owner: string;
  compressed: boolean;
  marketplaceUrl: string | null;
}

export type MarketSource = "tensor" | "coingecko" | "magiceden" | "orbis" | "none";

export interface PortfolioCollection {
  collectionName: string;
  collectionAddress: string | null;
  symbol: string | null;
  image: string | null;
  ownedCount: number;
  nfts: WalletNft[];
  floorPriceSol: number | null;
  floorChange24hPercent: number | null;
  volume24hSol: number | null;
  marketplaceUrl: string | null;
  dataSources: {
    wallet: "helius" | "orbis_rpc";
    market: MarketSource;
  };
}
