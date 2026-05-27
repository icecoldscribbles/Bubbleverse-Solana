import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useMemo, useEffect, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { NavTabs } from "@/components/NavTabs";
import { FilterRow } from "@/components/FilterRow";
import { BubbleUniverse } from "@/components/BubbleUniverse";
import { CollectionDrawer } from "@/components/CollectionDrawer";
import { NftTable } from "@/components/NftTable";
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

  // This page is NFT-only. Token mode is intentionally not surfaced here per the
  // unified BubbleVerse contract — meme coin tokens live at `/`.
  const showWalletPrompt = isPortfolio && !searchedWalletAddress;

  return (
    <div className="bg-[#041128] min-h-screen">
      <Navbar />

      {/* Spacer for fixed header (72-80px + 3px gradient) */}
      <div className="h-[75px] sm:h-[83px]" />

      <NavTabs />

      <FilterRow onRefresh={handleRefresh} isRefreshing={isRefreshing} />

      {/* Full-screen NFT bubble hero — matches HomePage treatment (no boxed card). */}
      <section
        id="nft-bubbles"
        className="relative w-full overflow-hidden"
        style={{
          height: "calc(100vh - 220px)",
          minHeight: 540,
          backgroundColor: "#041128",
          backgroundImage: [
            "radial-gradient(ellipse 55% 45% at 18% 28%, rgba(22,255,157,0.10) 0%, transparent 70%)",
            "radial-gradient(ellipse 50% 40% at 82% 72%, rgba(246,69,222,0.10) 0%, transparent 70%)",
            "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(7,29,67,0.55) 0%, rgba(4,17,40,0.95) 70%, #041128 100%)",
            "radial-gradient(rgba(255,255,255,0.035) 1px, transparent 1px)",
          ].join(", "),
          backgroundSize: "auto, auto, auto, 28px 28px",
        }}
      >
        <div className="absolute inset-0">
          {isLoadingBubbles ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <div className="w-14 h-14 rounded-full border-4 border-[#16ff9d]/20 border-t-[#16ff9d] animate-spin" />
                <div className="text-white/40 font-medium tracking-[0.2em] text-xs uppercase">Loading Universe</div>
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
          ) : showWalletPrompt ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center max-w-xs px-4">
                <div className="text-4xl mb-3">🎒</div>
                <div className="text-white/70 text-sm font-semibold mb-1">Paste a Solana wallet to view portfolio</div>
              </div>
            </div>
          ) : bubbleCollections.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-white/40 text-sm">
              <div className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-[#f5a623]" /> No NFT collections match your filters.</div>
            </div>
          ) : (
            <BubbleUniverse
              key={`nft-${bubbleCollections.map(c => c.id).join(',')}`}
              collections={bubbleCollections}
            />
          )}
        </div>

        {/* Hero safe zone — see HomePage for rationale. Mobile = top-down,
            desktop = left→right opaque panel. */}
        <div
          className="pointer-events-none absolute inset-0 z-[45] sm:hidden"
          style={{
            background:
              "linear-gradient(180deg, #041128 0%, rgba(4,17,40,0.95) 38%, rgba(4,17,40,0.65) 58%, transparent 78%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 z-[45] hidden sm:block"
          style={{
            background:
              "linear-gradient(100deg, #041128 0%, #041128 28%, rgba(4,17,40,0.95) 40%, rgba(4,17,40,0.55) 52%, transparent 65%)",
          }}
        />

        {/* Hero copy: text z-55 > scrim z-45 > bubble z-index ceiling of 40
            (BubbleUniverse hover/select bumps bubble to zIndex:40). */}
        <div className="pointer-events-none absolute inset-x-0 top-0 px-5 sm:px-10 lg:px-[72px] pt-5 sm:pt-10 lg:pt-14 z-[55]">
          <div className="max-w-[1440px] mx-auto">
            <div className="max-w-[560px] lg:max-w-[640px]">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f645de]/10 border border-[#f645de]/30 backdrop-blur-md text-[#f645de] text-[10px] sm:text-[11px] font-bold tracking-[0.14em] uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f645de] animate-pulse" />
                Solana NFT Radar
              </div>
              <h1
                className="mt-4 sm:mt-5 text-white font-extrabold tracking-tight"
                style={{ fontSize: "clamp(32px, 5vw, 58px)", lineHeight: 1.04 }}
              >
                Discover Solana's{" "}
                <span className="bg-gradient-to-r from-[#16ff9d] to-[#f645de] bg-clip-text text-transparent">hottest</span> NFTs
              </h1>
              <p className="mt-3 sm:mt-4 text-white/70 text-[13px] sm:text-[15px] lg:text-[16px] leading-relaxed max-w-[460px]">
                Track floor moves, volume and listings across the top Solana collections in one live bubble view.
              </p>
              <div className="mt-5 sm:mt-6 flex flex-col xs:flex-row sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pointer-events-auto">
                <a
                  href="#nft-table"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#16ff9d] text-[#041128] text-[13px] sm:text-[14px] font-bold shadow-[0_0_22px_rgba(22,255,157,0.45)] hover:brightness-110 transition-all whitespace-nowrap"
                >
                  Explore NFTs →
                </a>
                <a
                  href="/"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.04] border border-white/15 text-white/85 text-[13px] sm:text-[14px] font-semibold hover:bg-white/[0.08] transition-all whitespace-nowrap"
                >
                  View Meme Coins
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats ribbon */}
      <div className="px-3 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4 py-2 border-t border-b border-white/[0.05] text-[12px] text-white/55">
          <span>
            Total 24h Volume:{" "}
            <span className="text-white/85 font-semibold">
              {(() => {
                const sum = (nftData?.collections ?? []).reduce((a, c) => a + (c.volume24h ?? 0), 0);
                return `${sum >= 1000 ? `${(sum / 1000).toFixed(2)}K` : sum.toFixed(2)} SOL`;
              })()}
            </span>
          </span>
          <span>
            Collections:{" "}
            <span className="text-white/85 font-semibold">{sortedNfts.length}</span>
          </span>
        </div>
      </div>

      <div id="nft-table" />
      <NftTable collections={sortedNfts} isLoading={isLoadingNft} />

      <AppFooter />

      <CollectionDrawer />
      <SettingsPanel />
      <MenuPanel />
    </div>
  );
}
