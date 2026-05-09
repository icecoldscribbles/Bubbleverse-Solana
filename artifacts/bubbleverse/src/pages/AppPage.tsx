import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useMemo, useEffect, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { ControlsBar } from "@/components/ControlsBar";
import { BubbleUniverse } from "@/components/BubbleUniverse";
import { CollectionDrawer } from "@/components/CollectionDrawer";
import { CollectionTable } from "@/components/CollectionTable";
import { AppFooter } from "@/components/AppFooter";
import { SettingsPanel } from "@/components/SettingsPanel";
import { MenuPanel } from "@/components/MenuPanel";
import { WalletCollectionSummary } from "@/components/wallet/WalletCollectionSummary";
import { useStore } from "@/store/useStore";
import { NFTCollection, PortfolioCollection } from "@/lib/types";
import { Wallet, RefreshCw } from "lucide-react";

type DataSource = "magiceden" | "orbis" | "mock";

async function fetchCollections(limit: number): Promise<{ collections: NFTCollection[]; source: DataSource }> {
  const res = await fetch(`/api/collections/trending?limit=${limit}`);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json() as Promise<{ collections: NFTCollection[]; source: DataSource }>;
}

async function fetchWalletNfts(address: string): Promise<{
  collections: PortfolioCollection[];
  source: string;
  total: number;
}> {
  const res = await fetch(`/api/wallet-nfts?wallet=${encodeURIComponent(address)}`);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

/** Convert a PortfolioCollection into a synthetic NFTCollection for the bubble canvas */
function portfolioToCollection(pc: PortfolioCollection): NFTCollection {
  const id = pc.collectionAddress ?? pc.collectionName.toLowerCase().replace(/\s+/g, '-');
  const estValue = pc.ownedCount * (pc.floorPriceSol ?? 0);
  const mktSrc = pc.dataSources.market;
  return {
    id,
    slug:          id,
    symbol:        pc.symbol,
    name:          pc.collectionName,
    chain:         "solana",
    image:         pc.image,
    banner:        null,
    description:   null,
    floorPrice:    pc.floorPriceSol,
    floorCurrency: "SOL",
    floorChange1h:   null,
    floorChange24h:  pc.floorChange24hPercent,
    floorChange7d:   null,
    floorChange30d:  null,
    volume24h:     pc.volume24hSol,
    volume7d:      null,
    volume30d:     null,
    sales24h:      null,
    listedCount:   null,
    totalSupply:   null,
    holders:       null,
    marketCapEstimate: estValue > 0 ? estValue : null,
    verified:      mktSrc === "magiceden" || mktSrc === "orbis",
    marketplaceUrl: pc.marketplaceUrl,
    marketplaces:  { magicEden: pc.marketplaceUrl },
    bubbleScore:   null,
    topOffer:      null,
    dataSource:    mktSrc === "magiceden" ? "magiceden" : mktSrc === "orbis" ? "orbis" : "mock",
    ownedNftCount: pc.ownedCount,
  };
}

export default function AppPage() {
  const {
    sortBy, timeframe, viewMode,
    searchQuery, watchlistOnly, watchlist,
    hideZeroMovements,
    walletAddress,
    appMode, setAppMode,
    portfolioCollections, setPortfolioCollections,
    portfolioLoading, setPortfolioLoading,
    setWalletModalOpen,
  } = useStore();

  // ── Market data ──────────────────────────────────────────────────────────────
  const { data, isLoading, isFetching, refetch, dataUpdatedAt } = useQuery({
    queryKey: ["collections", "trending"],
    queryFn:  () => fetchCollections(150),
    refetchInterval: 60_000,
    staleTime:       55_000,
    placeholderData: keepPreviousData,
  });

  // ── Portfolio data ───────────────────────────────────────────────────────────
  const portfolioQuery = useQuery({
    queryKey: ["wallet-nfts", walletAddress],
    queryFn:  () => fetchWalletNfts(walletAddress!),
    enabled:  !!walletAddress && appMode === "portfolio",
    staleTime: 3 * 60_000,
    refetchInterval: false,
  });

  useEffect(() => {
    if (portfolioQuery.data?.collections) {
      setPortfolioCollections(portfolioQuery.data.collections);
    }
    setPortfolioLoading(portfolioQuery.isLoading || portfolioQuery.isFetching);
  }, [portfolioQuery.data, portfolioQuery.isLoading, portfolioQuery.isFetching, setPortfolioCollections, setPortfolioLoading]);

  const refetchPortfolio = useCallback(() => { portfolioQuery.refetch(); }, [portfolioQuery]);

  // ── Collections to display ───────────────────────────────────────────────────
  const displayCollections = useMemo((): NFTCollection[] => {
    if (appMode === "portfolio") {
      const synth = portfolioCollections.map(portfolioToCollection);
      if (!searchQuery) return synth;
      const q = searchQuery.toLowerCase();
      return synth.filter(c => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q));
    }

    const raw = data?.collections ?? [];
    return raw.filter(c => {
      if (searchQuery && !c.name.toLowerCase().includes(searchQuery.toLowerCase()) && !c.slug.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (watchlistOnly && !watchlist.includes(c.slug)) return false;
      if (hideZeroMovements && c.floorChange24h === 0) return false;
      return true;
    });
  }, [appMode, portfolioCollections, data?.collections, searchQuery, watchlistOnly, watchlist, hideZeroMovements]);

  const sorted = useMemo(() => {
    if (appMode === "portfolio") {
      return [...displayCollections].sort(
        (a, b) => ((b.ownedNftCount ?? 0) * (b.floorPrice ?? 0)) - ((a.ownedNftCount ?? 0) * (a.floorPrice ?? 0))
      );
    }

    const nullLast = (av: number | null, bv: number | null, desc = true): number => {
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      return desc ? bv - av : av - bv;
    };

    let arr = [...displayCollections];
    if      (sortBy === "gainers")    { arr = arr.filter(c => (c.floorChange24h ?? 0) > 0); arr.sort((a, b) => nullLast(a.floorChange24h, b.floorChange24h, true)); }
    else if (sortBy === "losers")     { arr = arr.filter(c => (c.floorChange24h ?? 0) < 0); arr.sort((a, b) => nullLast(a.floorChange24h, b.floorChange24h, false)); }
    else if (sortBy === "floorPrice") { arr.sort((a, b) => nullLast(a.floorPrice, b.floorPrice, true)); }
    else                              { arr.sort((a, b) => nullLast(a.volume24h, b.volume24h, true)); }

    if (import.meta.env.DEV) {
      console.log("activeFilter", sortBy);
      console.log("visibleCollections count", arr.length);
      console.log("first 5 visible", arr.slice(0, 5).map(c => ({ name: c.name, floorChange24h: c.floorChange24h, volume24h: c.volume24h, floorPrice: c.floorPrice, listedCount: c.listedCount })));
    }
    return arr;
  }, [displayCollections, sortBy, appMode]);

  const isPortfolio  = appMode === "portfolio";
  // Use portfolioQuery.isLoading directly to avoid the one-render delay from
  // the Zustand store effect, which caused a flash of PortfolioEmpty before
  // the loading spinner appeared.
  const isLoadingAny = isPortfolio
    ? (portfolioLoading || portfolioQuery.isLoading || portfolioQuery.isFetching)
    : isLoading;
  const portfolioSource  = portfolioQuery.data?.source;
  const portfolioIsError = portfolioQuery.isError || portfolioSource === "error";
  const noResults    = !isLoadingAny && sorted.length === 0;

  if (import.meta.env.DEV && isPortfolio) {
    console.log("[Portfolio] appMode", appMode);
    console.log("[Portfolio] walletAddress", walletAddress);
    console.log("[Portfolio] isLoadingAny", isLoadingAny);
    console.log("[Portfolio] portfolioCollections.length", portfolioCollections.length);
    console.log("[Portfolio] sorted.length", sorted.length);
    console.log("[Portfolio] portfolioSource", portfolioSource);
    console.log("[Portfolio] portfolioIsError", portfolioIsError);
  }

  // ── Portfolio empty state (inside canvas) ────────────────────────────────────
  const PortfolioEmpty = () => {
    if (!walletAddress) {
      return (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
          <div className="text-center max-w-xs px-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#16ff9d]/20 to-[#f645de]/20 border border-white/10 flex items-center justify-center mx-auto mb-4">
              <Wallet className="w-7 h-7 text-[#16ff9d]/60" />
            </div>
            <div className="text-white/80 text-base font-bold mb-2">Connect your wallet</div>
            <div className="text-white/40 text-sm mb-4">Connect a Solana wallet to view your personal BubbleVerse.</div>
            <button
              onClick={() => setWalletModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#16ff9d]/10 border border-[#16ff9d]/30 text-[#16ff9d] text-sm font-semibold hover:bg-[#16ff9d]/20 transition-all"
            >
              Connect Wallet
            </button>
          </div>
        </div>
      );
    }
    if (portfolioLoading) return null;
    return (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center max-w-xs px-4">
          <div className="text-4xl mb-3">🎒</div>
          <div className="text-white/75 text-sm font-semibold mb-1">No Solana NFT collections found</div>
          <div className="text-white/35 text-xs leading-relaxed mb-1">
            {portfolioIsError ? "Couldn't load your wallet data right now." : "We couldn't detect any Solana NFT collections in this wallet yet."}
          </div>
          <div className="text-white/20 text-[11px] mb-4">Try another wallet or refresh in a moment.</div>
          <button
            onClick={refetchPortfolio}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/50 text-xs hover:text-white/80 hover:bg-white/10 transition-all"
          >
            <RefreshCw className="w-3 h-3" />
            Refresh
          </button>
        </div>
      </div>
    );
  };

  // ── List-only mode ───────────────────────────────────────────────────────────
  if (viewMode === "list") {
    return (
      <div className="h-[100dvh] flex flex-col bg-[#041128] overflow-hidden">
        <Navbar />
        <div className="flex-1 flex flex-col mt-[57px] overflow-hidden">
          <ControlsBar
            onRefresh={isPortfolio ? refetchPortfolio : () => refetch()}
            isRefreshing={isPortfolio ? portfolioLoading : isFetching}
            lastUpdatedAt={isPortfolio ? undefined : dataUpdatedAt || undefined}
          />
          {isPortfolio && walletAddress && (
            <WalletCollectionSummary
              collections={portfolioCollections}
              walletAddress={walletAddress}
              isLoading={portfolioLoading}
              onRefresh={refetchPortfolio}
            />
          )}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <CollectionTable collections={sorted} isLoading={isLoadingAny} fullHeight />
          </div>
          <AppFooter />
        </div>
        <CollectionDrawer />
        <SettingsPanel />
        <MenuPanel />
      </div>
    );
  }

  // ── Bubble mode ──────────────────────────────────────────────────────────────
  return (
    <div className="bg-[#041128]">
      <Navbar />

      {/* Hero: full-viewport canvas */}
      <div className="h-[100dvh] flex flex-col">
        <div className="h-[57px] shrink-0" />
        <ControlsBar
          onRefresh={isPortfolio ? refetchPortfolio : () => refetch()}
          isRefreshing={isPortfolio ? portfolioLoading : isFetching}
          lastUpdatedAt={isPortfolio ? undefined : dataUpdatedAt || undefined}
        />
        <div className="flex-1 relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_#071d43_0%,_#041128_70%)] min-h-0">
          {isLoadingAny ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full border-4 border-[#16ff9d]/20 border-t-[#16ff9d] animate-spin" />
                <div className="text-white/40 font-medium tracking-[0.2em] text-xs uppercase">
                  {isPortfolio ? "Loading Portfolio" : "Loading Universe"}
                </div>
              </div>
            </div>
          ) : isPortfolio && (!walletAddress || sorted.length === 0) ? (
            <PortfolioEmpty />
          ) : (
            <BubbleUniverse
              key={`${sortBy}-${searchQuery}-${sorted.map(c => c.id).join(',')}`}
              collections={sorted}
            />
          )}

          {!isLoadingAny && noResults && !isPortfolio && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <div className="text-4xl mb-3">🔭</div>
                <div className="text-white/50 text-sm">No collections match your filters.</div>
              </div>
            </div>
          )}

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 pointer-events-none opacity-40">
            <div className="text-white/50 text-[10px] uppercase tracking-widest">
              {isPortfolio && sorted.length > 0 ? "Portfolio" : "Collections"}
            </div>
            <svg className="w-4 h-4 text-white/40 animate-bounce" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Below fold */}
      <section className="bg-[#041128] border-t border-white/[0.04]">
        {isPortfolio ? (
          <>
            {/* Collection Summary — only when wallet address is known.
                In portfolio mode without a connected wallet this section is
                skipped, but CollectionTable still renders so the page is never
                replaced by a bare empty-state message. */}
            {walletAddress && (
              <WalletCollectionSummary
                collections={portfolioCollections}
                walletAddress={walletAddress}
                isLoading={isLoadingAny}
                onRefresh={refetchPortfolio}
              />
            )}
            {/* Always render CollectionTable — it owns its own empty-state row.
                The "No Solana NFT collections found" message lives ONLY inside
                the canvas area above (PortfolioEmpty overlay), never here. */}
            <CollectionTable collections={sorted} isLoading={isLoadingAny} freeFlow />
          </>
        ) : (
          /* Market mode */
          <CollectionTable collections={sorted} isLoading={isLoadingAny} freeFlow />
        )}
        <AppFooter />
      </section>

      <CollectionDrawer />
      <SettingsPanel />
      <MenuPanel />
    </div>
  );
}
