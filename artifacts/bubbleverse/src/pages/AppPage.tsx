import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useMemo, useEffect, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { FilterRow } from "@/components/FilterRow";
import { BubbleUniverse } from "@/components/BubbleUniverse";
import { CollectionDrawer } from "@/components/CollectionDrawer";
import { NftTable } from "@/components/NftTable";
import { TokenTable } from "@/components/TokenTable";
import { AppFooter } from "@/components/AppFooter";
import { SettingsPanel } from "@/components/SettingsPanel";
import { MenuPanel } from "@/components/MenuPanel";
import { useTokenData } from "@/hooks/useTokenData";
import { useStore } from "@/store/useStore";
import { NFTCollection, DataSource, PortfolioCollection } from "@/lib/types";
import type { TokenAsset } from "@/lib/token-types";
import { RefreshCw, AlertTriangle, WifiOff } from "lucide-react";

type ApiDataSource = DataSource | "unavailable" | string;

type AppConfig = {
  heliusKeyPresent: boolean;
  heliusRpcPresent: boolean;
  rpcUrl: string | null;
};

async function fetchAppConfig(): Promise<AppConfig> {
  const res = await fetch("/api/config");
  if (!res.ok) return { heliusKeyPresent: false, heliusRpcPresent: false, rpcUrl: null };
  return res.json() as Promise<AppConfig>;
}

async function fetchCollections(limit: number): Promise<{ collections: NFTCollection[]; source: ApiDataSource }> {
  const res = await fetch(`/api/collections/trending?limit=${limit}`);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json() as Promise<{ collections: NFTCollection[]; source: ApiDataSource }>;
}

async function fetchWalletNfts(address: string): Promise<{
  collections: PortfolioCollection[];
  source: string;
  total: number;
}> {
  const res = await fetch(`/api/wallet-nfts?wallet=${encodeURIComponent(address)}`);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json() as Promise<{ collections: PortfolioCollection[]; source: string; total: number }>;
}

/** Synthesize an NFTCollection from a token so BubbleUniverse can render it unchanged. */
function tokenToCollection(t: TokenAsset): NFTCollection {
  return {
    id: `token-${t.id}`,
    slug: t.id,
    symbol: t.symbol,
    collectionAddress: null,
    name: `$${t.symbol}`,
    chain: "solana",
    image: t.image,
    banner: null,
    description: null,
    floorPrice: t.priceUsd,
    floorCurrency: "USD",
    floorChange1h: null,
    floorChange24h: t.change24hPercent,
    floorChange7d: null,
    floorChange30d: null,
    volume24h: t.volume24hUsd,
    volume7d: null,
    volume30d: null,
    sales24h: null,
    listedCount: null,
    totalSupply: null,
    holders: null,
    marketCapEstimate: t.marketCapUsd,
    verified: true,
    marketplaceUrl: `https://www.coingecko.com/en/coins/${t.id}`,
    marketplaces: {},
    bubbleScore: null,
    topOffer: null,
    dataSource: t.source === "coingecko" ? "coingecko" : "mock",
  };
}

function portfolioToCollection(pc: PortfolioCollection): NFTCollection {
  const id = pc.collectionAddress ?? pc.collectionName.toLowerCase().replace(/\s+/g, '-');
  const estValue = pc.ownedCount * (pc.floorPriceSol ?? 0);
  const ms = pc.dataSources.market;
  const dataSource: DataSource =
    ms === "tensor" ? "tensor" : ms === "coingecko" ? "coingecko" : ms === "magiceden" ? "magiceden" : ms === "orbis" ? "orbis" : "mock";
  return {
    id, slug: id, symbol: pc.symbol, collectionAddress: pc.collectionAddress,
    name: pc.collectionName, chain: "solana", image: pc.image, banner: null, description: null,
    floorPrice: pc.floorPriceSol, floorCurrency: "SOL",
    floorChange1h: null, floorChange24h: pc.floorChange24hPercent, floorChange7d: null, floorChange30d: null,
    volume24h: pc.volume24hSol, volume7d: null, volume30d: null,
    sales24h: null, listedCount: null, totalSupply: null, holders: null,
    marketCapEstimate: estValue > 0 ? estValue : null,
    verified: ms !== "none", marketplaceUrl: pc.marketplaceUrl, marketplaces: { magicEden: pc.marketplaceUrl },
    bubbleScore: null, topOffer: null, dataSource, ownedNftCount: pc.ownedCount,
  };
}

export default function AppPage() {
  const {
    sortBy, timeframe, searchQuery, watchlistOnly, watchlist, hideZeroMovements,
    searchedWalletAddress, appMode, setAppMode, assetMode,
    portfolioCollections, setPortfolioCollections, portfolioLoading, setPortfolioLoading,
  } = useStore();

  const { data: appConfig } = useQuery({
    queryKey: ["app-config"], queryFn: fetchAppConfig, staleTime: Infinity, refetchOnWindowFocus: false,
  });

  const { data: nftData, isLoading: isLoadingNft, isFetching: isFetchingNft, refetch: refetchNft } = useQuery({
    queryKey: ["collections", "trending"],
    queryFn: () => fetchCollections(150),
    refetchInterval: 60_000, staleTime: 55_000, placeholderData: keepPreviousData,
  });

  const tokenQuery = useTokenData(50);

  const portfolioQuery = useQuery({
    queryKey: ["wallet-nfts", searchedWalletAddress],
    queryFn: () => fetchWalletNfts(searchedWalletAddress!),
    enabled: !!searchedWalletAddress && appMode === "portfolio",
    staleTime: 3 * 60_000, refetchInterval: false,
  });

  useEffect(() => {
    if (portfolioQuery.data?.collections) setPortfolioCollections(portfolioQuery.data.collections);
    setPortfolioLoading(portfolioQuery.isLoading || portfolioQuery.isFetching);
  }, [portfolioQuery.data, portfolioQuery.isLoading, portfolioQuery.isFetching, setPortfolioCollections, setPortfolioLoading]);

  const refetchPortfolio = useCallback(() => { portfolioQuery.refetch(); }, [portfolioQuery]);

  // ── Filtered collections (NFTs only — search/watchlist/etc) ─────────────────
  const filteredNfts = useMemo((): NFTCollection[] => {
    if (appMode === "portfolio") {
      const synth = portfolioCollections.map(portfolioToCollection);
      if (!searchQuery) return synth;
      const q = searchQuery.toLowerCase();
      return synth.filter(c => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q));
    }
    const raw = nftData?.collections ?? [];
    return raw.filter(c => {
      if (searchQuery && !c.name.toLowerCase().includes(searchQuery.toLowerCase()) && !c.slug.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (watchlistOnly && !watchlist.includes(c.slug)) return false;
      if (hideZeroMovements && c.floorChange24h === 0) return false;
      return true;
    });
  }, [appMode, portfolioCollections, nftData?.collections, searchQuery, watchlistOnly, watchlist, hideZeroMovements]);

  const sortedNfts = useMemo(() => {
    if (appMode === "portfolio") {
      return [...filteredNfts].sort((a, b) => ((b.ownedNftCount ?? 0) * (b.floorPrice ?? 0)) - ((a.ownedNftCount ?? 0) * (a.floorPrice ?? 0)));
    }
    const nullLast = (av: number | null, bv: number | null, desc = true): number => {
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      return desc ? bv - av : av - bv;
    };
    const arr = [...filteredNfts];
    if      (sortBy === "gainers")    { return arr.filter(c => (c.floorChange24h ?? 0) > 0).sort((a, b) => nullLast(a.floorChange24h, b.floorChange24h, true)); }
    else if (sortBy === "losers")     { return arr.filter(c => (c.floorChange24h ?? 0) < 0).sort((a, b) => nullLast(a.floorChange24h, b.floorChange24h, false)); }
    else if (sortBy === "floorPrice") { return arr.sort((a, b) => nullLast(a.floorPrice, b.floorPrice, true)); }
    else                              { return arr.sort((a, b) => nullLast(a.volume24h, b.volume24h, true)); }
  }, [filteredNfts, sortBy, appMode]);

  // ── Token data + filter (by search) ─────────────────────────────────────────
  const filteredTokens = useMemo((): TokenAsset[] => {
    const all = tokenQuery.data?.tokens ?? [];
    if (!searchQuery) return all;
    const q = searchQuery.toLowerCase();
    return all.filter(t => t.symbol.toLowerCase().includes(q) || t.name.toLowerCase().includes(q));
  }, [tokenQuery.data, searchQuery]);

  // ── Bubble canvas data: depends on assetMode ────────────────────────────────
  const bubbleCollections = useMemo((): NFTCollection[] => {
    if (assetMode === "token") return filteredTokens.slice(0, 30).map(tokenToCollection);
    return sortedNfts.slice(0, 40);
  }, [assetMode, filteredTokens, sortedNfts]);

  const isPortfolio = appMode === "portfolio";
  const isLoadingBubbles = assetMode === "token" ? tokenQuery.isLoading : (isPortfolio ? portfolioLoading : isLoadingNft);
  const marketUnavailable = !isPortfolio && assetMode === "nft" && !isLoadingNft && nftData?.source === "unavailable";

  const handleRefresh = useCallback(() => {
    if (assetMode === "token") tokenQuery.refetch();
    else if (isPortfolio) refetchPortfolio();
    else refetchNft();
  }, [assetMode, isPortfolio, refetchPortfolio, refetchNft, tokenQuery]);

  const isRefreshing = assetMode === "token" ? tokenQuery.isFetching : (isPortfolio ? portfolioLoading : isFetchingNft);

  return (
    <div className="bg-[#041128] min-h-screen">
      <Navbar />

      {/* Spacer for fixed header (72-80px + 3px gradient) */}
      <div className="h-[75px] sm:h-[83px]" />

      <FilterRow onRefresh={handleRefresh} isRefreshing={isRefreshing} />

      {/* Bubble universe — rounded mask */}
      <div className="px-3 sm:px-6 pt-2 pb-4">
        <div className="max-w-[1440px] mx-auto">
          <div
            className="relative w-full overflow-hidden rounded-[28px] border border-white/[0.06]"
            style={{
              height: "min(72vh, 720px)",
              background:
                "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(7,29,67,0.85) 0%, rgba(4,17,40,0.95) 60%, #041128 100%)",
              boxShadow: "inset 0 0 80px rgba(22,255,157,0.06), inset 0 0 40px rgba(246,69,222,0.04)",
            }}
          >
            {isLoadingBubbles ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-14 h-14 rounded-full border-4 border-[#16ff9d]/20 border-t-[#16ff9d] animate-spin" />
                  <div className="text-white/40 font-medium tracking-[0.2em] text-xs uppercase">
                    Loading {assetMode === "token" ? "Tokens" : "Universe"}
                  </div>
                </div>
              </div>
            ) : marketUnavailable ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center max-w-sm px-4">
                  <div className="w-16 h-16 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center mx-auto mb-4">
                    <WifiOff className="w-7 h-7 text-white/30" />
                  </div>
                  <div className="text-white/60 text-sm font-semibold mb-1">Market data temporarily unavailable</div>
                  <button onClick={() => refetchNft()} className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60 text-xs hover:text-white">
                    <RefreshCw className="w-3 h-3" /> Retry
                  </button>
                </div>
              </div>
            ) : isPortfolio && !searchedWalletAddress && assetMode === "nft" ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center max-w-xs px-4">
                  <div className="text-4xl mb-3">🎒</div>
                  <div className="text-white/70 text-sm font-semibold mb-1">Paste a Solana wallet to view portfolio</div>
                </div>
              </div>
            ) : !isPortfolio && bubbleCollections.length === 0 && !isLoadingBubbles ? (
              <div className="absolute inset-0 flex items-center justify-center text-white/40 text-sm">
                {assetMode === "token" && !tokenQuery.data ? (
                  <div className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-[#f5a623]" /> Token data unavailable</div>
                ) : "No assets to display."}
              </div>
            ) : (
              <BubbleUniverse
                key={`${assetMode}-${bubbleCollections.map(c => c.id).join(',')}`}
                collections={bubbleCollections}
              />
            )}
          </div>
        </div>
      </div>

      {/* Stats ribbon */}
      <div className="px-3 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4 py-2 border-t border-b border-white/[0.05] text-[12px] text-white/55">
          <span>
            Total Volume:{" "}
            <span className="text-white/85 font-semibold">
              {(() => {
                if (assetMode === "token") {
                  const sum = (tokenQuery.data?.tokens ?? []).reduce((a, t) => a + (t.volume24hUsd ?? 0), 0);
                  if (sum >= 1e9) return `$${(sum / 1e9).toFixed(2)}B`;
                  if (sum >= 1e6) return `$${(sum / 1e6).toFixed(2)}M`;
                  return `$${sum.toFixed(0)}`;
                }
                const sum = (nftData?.collections ?? []).reduce((a, c) => a + (c.volume24h ?? 0), 0);
                return `${sum >= 1000 ? `${(sum / 1000).toFixed(2)}K` : sum.toFixed(2)} SOL`;
              })()}
            </span>
          </span>
          <span>
            Items:{" "}
            <span className="text-white/85 font-semibold">
              {assetMode === "token" ? (tokenQuery.data?.tokens.length ?? 0) : sortedNfts.length}
            </span>
          </span>
        </div>
      </div>

      {/* Tables — conditional on assetMode so /nfts stays NFT-only */}
      {assetMode === "nft" ? (
        <NftTable collections={sortedNfts} isLoading={isLoadingNft} />
      ) : (
        <TokenTable tokens={filteredTokens} isLoading={tokenQuery.isLoading} />
      )}

      <AppFooter />

      <CollectionDrawer />
      <SettingsPanel />
      <MenuPanel />
    </div>
  );
}
