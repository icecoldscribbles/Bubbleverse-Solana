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
  | "helius"
  | "mock"
  | "unavailable";

export interface NFTCollection {
  id:                 string;
  name:               string;
  slug:               string;
  symbol:             string | null;
  collectionAddress?: string | null;  // on-chain collection address (Solana pubkey or similar)
  chain:              NFTChain;
  image:              string | null;
  banner:             string | null;
  description:        string | null;
  floorPrice:         number | null;   // current floor in SOL — never timeframe-scoped
  floorCurrency:      string | null;
  floorChange1h:      number | null;   // % change over 1 h
  floorChange24h:     number | null;   // % change over 24 h
  floorChange7d:      number | null;   // % change over 7 d
  floorChange30d:     number | null;   // % change over 30 d
  volume24h:          number | null;
  volume7d:           number | null;
  volume30d:          number | null;
  sales24h:           number | null;
  listedCount:        number | null;
  totalSupply:        number | null;
  holders:            number | null;
  marketCapEstimate:  number | null;
  verified:           boolean;
  marketplaceUrl:     string | null;
  marketplaces: {
    openSea?:   string | null;
    magicEden?: string | null;
    tensor?:    string | null;
    blur?:      string | null;
  };
  bubbleScore:  number | null;
  topOffer?:    number | null;
  ownedNftCount?: number;            // only set for wallet-lookup (Helius) collections
  dataSource:   DataSource;
}

export interface NFTProvider {
  getTrendingCollections(params?: {
    limit?:     number;
    chain?:     NFTChain;
    timeframe?: "1h" | "6h" | "24h" | "7d" | "30d";
    sortBy?:    string;
  }): Promise<NFTCollection[]>;
  searchCollections(query: string): Promise<NFTCollection[]>;
  getCollection(slug: string): Promise<NFTCollection | null>;
}
