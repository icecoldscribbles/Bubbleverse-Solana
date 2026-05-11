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
import { PortfolioDebugPanel } from "@/components/wallet/PortfolioDebugPanel";
import { MarketDebugPanel } from "@/components/MarketDebugPanel";
import { useStore } from "@/store/useStore";
import { NFTCollection, DataSource, PortfolioCollection } from "@/lib/types";
import { Search, RefreshCw, AlertTriangle, WifiOff } from "lucide-react";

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
  const data = await res.json() as { collections: PortfolioCollection[]; source: string; total: number };

  if (import.meta.env.DEV) {
    if (data.source === "none") {
      console.warn("[Helius] source=none — HELIUS_API_KEY is not set on the server.");
    } else if (data.source === "error") {
      console.error("[Helius] source=error — Helius DAS call failed. Check server logs.");
    } else {
      console.log(`[Helius] source=${data.source}, total NFTs=${data.total}, collections=${data.collections.length}`);
    }
  }

  return data;
}

/** Convert a PortfolioCollection into a synthetic NFTCollection for the bubble canvas */
function portfolioToCollection(pc: PortfolioCollection): NFTCollection {
  const id       = pc.collectionAddress ?? pc.collectionName.toLowerCase().replace(/\s+/g, '-');
  const estValue = pc.ownedCount * (pc.floorPriceSol ?? 0);
  const mktSrc   = pc.dataSources.market;

  const dataSource: DataSource =
    mktSrc === "tensor"    ? "tensor"    :
    mktSrc === "coingecko" ? "coingecko" :
    mktSrc === "magiceden" ? "magiceden" :
    mktSrc === "orbis"     ? "orbis"     :
    "mock";

  return {
    id,
    slug:              id,
    symbol:            pc.symbol,
    collectionAddress: pc.collectionAddress,
    name:              pc.collectionName,
    chain:             "solana",
    image:             pc.image,
    banner:            null,
    description:       null,
    floorPrice:        pc.floorPriceSol,
    floorCurrency:     "SOL",
    floorChange1h:     null,
    floorChange24h:    pc.floorChange24hPercent,
    floorChange7d:     null,
    floorChange30d:    null,
    volume24h:         pc.volume24hSol,
    volume7d:          null,
    volume30d:         null,
    sales24h:          null,
    listedCount:       null,
    totalSupply:       null,
    holders:           null,
    marketCapEstimate: estValue > 0 ? estValue : null,
    verified:          mktSrc !== "none",
    marketplaceUrl:    pc.marketplaceUrl,
    marketplaces:      { magicEden: pc.marketplaceUrl },
    bubbleScore:       null,
    topOffer:          null,
    dataSource,
    ownedNftCount:     pc.ownedCount,
  };
}

export default function AppPage() {
  const {
    sortBy, timeframe, viewMode,
    searchQuery, watchlistOnly, watchlist,
    hideZeroMovements,
    searchedWalletAddress,
    appMode, setAppMode,
    portfolioCollections, setPortfolioCollections,
    portfolioLoading, setPortfolioLoading,
    bumpWalletInputFocus,
  } = useStore();

  // ── App config (helius key / RPC presence) ───────────────────────────────────
  const { data: appConfig } = useQuery({
    queryKey: ["app-config"],
    queryFn: fetchAppConfig,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  // ── Market data ──────────────────────────────────────────────────────────────
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["collections", "trending"],
    queryFn:  () => fetchCollections(150),
    refetchInterval: 60_000,
    staleTime:       55_000,
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (!import.meta.env.DEV || !data) return;
    console.log(`[Market] source=${data.source}  count=${data.collections.length}`);
    console.table(data.collections.slice(0, 10).map(c => ({
      name:           c.name,
      floorPrice:     c.floorPrice,
      floorChange24h: c.floorChange24h,
      volume24h:      c.volume24h,
      dataSource:     c.dataSource,
    })));
    if (data.source === "unavailable") {
      console.warn("[Market] source=unavailable — all providers failed. No market data.");
    } else if (data.source === "mock") {
      console.warn("[Market] Using MOCK data — all live APIs are unreachable.");
    }
  }, [data]);

  // ── Portfolio data ───────────────────────────────────────────────────────────
  const portfolioQuery = useQuery({
    queryKey: ["wallet-nfts", searchedWalletAddress],
    queryFn:  () => fetchWalletNfts(searchedWalletAddress!),
    enabled:  !!searchedWalletAddress && appMode === "portfolio",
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

    return arr;
  }, [displayCollections, sortBy, appMode]);

  const isPortfolio  = appMode === "portfolio";
  const isLoadingAny = isPortfolio
    ? (portfolioLoading || portfolioQuery.isLoading || portfolioQuery.isFetching)
    : isLoading;
  const portfolioSource  = portfolioQuery.data?.source;
  const portfolioIsError = portfolioQuery.isError || portfolioSource === "error";
  const portfolioKeyMissing =
    (portfolioSource === "none" && !!searchedWalletAddress) ||
    (!!searchedWalletAddress && appConfig?.heliusKeyPresent === false);
  const noResults = !isLoadingAny && sorted.length === 0;

  // ── Market unavailable state ──────────────────────────────────────────────────
  const marketUnavailable = !isPortfolio && !isLoading && data?.source === "unavailable";

  // ── Portfolio canvas overlay ─────────────────────────────────────────────────
  const PortfolioEmpty = () => {
    if (!searchedWalletAddress) {
      return (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
          <div className="text-center max-w-xs px-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#16ff9d]/20 to-[#f645de]/20 border border-white/10 flex items-center justify-center mx-auto mb-4">
              <Search className="w-7 h-7 text-[#16ff9d]/60" />
            </div>
            <div className="text-white/80 text-base font-bold mb-2">Look up a wallet</div>
            <div className="text-white/40 text-sm mb-4">
              Paste any Solana wallet address to view its NFT portfolio as a bubble universe.
            </div>
            <button
              onClick={() => bumpWalletInputFocus()}
              className="px-5 py-2.5 rounded-xl bg-[#16ff9d]/10 border border-[#16ff9d]/30 text-[#16ff9d] text-sm font-semibold hover:bg-[#16ff9d]/20 transition-all"
            >
              Paste wallet address
            </button>
          </div>
        </div>
      );
    }

    if (portfolioLoading) return null;

    if (portfolioKeyMissing) {
      return (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
          <div className="text-center max-w-sm px-4">
            <div className="w-16 h-16 rounded-full bg-[#f5a623]/10 border border-[#f5a623]/20 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-7 h-7 text-[#f5a623]/70" />
            </div>
            <div className="text-white/80 text-sm font-bold mb-1">Helius API Key Required</div>
            <div className="text-white/40 text-xs leading-relaxed mb-3">
              The <code className="text-[#f5a623]/80 bg-white/5 px-1 rounded">HELIUS_API_KEY</code> secret is not set.
              Add it in your Replit Secrets to enable wallet NFT loading.
            </div>
            <div className="bg-[#071d43] border border-white/[0.08] rounded-xl px-4 py-3 text-left mb-4">
              <div className="text-[10px] text-white/30 uppercase tracking-widest mb-1.5">How to fix</div>
              <ol className="text-xs text-white/50 space-y-1 list-decimal list-inside">
                <li>Get a free API key at <a href="https://helius.dev" target="_blank" rel="noopener noreferrer" className="text-[#16ff9d]/70 hover:text-[#16ff9d] underline">helius.dev</a></li>
                <li>Go to Replit Secrets (lock icon in sidebar)</li>
                <li>Add <code className="text-white/70">HELIUS_API_KEY</code> = your key</li>
                <li>Restart the API Server workflow</li>
              </ol>
            </div>
            <button
              onClick={refetchPortfolio}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/50 text-xs hover:text-white/80 hover:bg-white/10 transition-all"
            >
              <RefreshCw className="w-3 h-3" />
              Retry
            </button>
          </div>
        </div>
      );
    }

    if (portfolioIsError) {
      return (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center max-w-xs px-4">
            <div className="text-4xl mb-3">⚠️</div>
            <div className="text-white/75 text-sm font-semibold mb-1">Unable to load wallet NFTs right now</div>
            <div className="text-white/35 text-xs leading-relaxed mb-4">
              The Helius API call failed. Check the server logs for details.
            </div>
            <button
              onClick={refetchPortfolio}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/50 text-xs hover:text-white/80 hover:bg-white/10 transition-all"
            >
              <RefreshCw className="w-3 h-3" />
              Retry
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center max-w-xs px-4">
          <div className="text-4xl mb-3">🎒</div>
          <div className="text-white/75 text-sm font-semibold mb-1">No Solana NFTs found for this wallet</div>
          <div className="text-white/35 text-xs leading-relaxed mb-4">
            Try another wallet address or refresh in a moment.
          </div>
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

  // ── Market unavailable overlay ────────────────────────────────────────────────
  const MarketUnavailable = () => (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="text-center max-w-sm px-4">
        <div className="w-16 h-16 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center mx-auto mb-4">
          <WifiOff className="w-7 h-7 text-white/30" />
        </div>
        <div className="text-white/60 text-sm font-semibold mb-1">Market data temporarily unavailable</div>
        <div className="text-white/25 text-xs leading-relaxed mb-4">
          All market data sources are unreachable. The universe will reload automatically.
        </div>
        <button
          onClick={() => refetch()}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/50 text-xs hover:text-white/80 hover:bg-white/10 transition-all"
        >
          <RefreshCw className="w-3 h-3" />
          Retry now
        </button>
      </div>
    </div>
  );

  // ── List-only mode ───────────────────────────────────────────────────────────
  if (viewMode === "list") {
    return (
      <div className="h-[100dvh] flex flex-col bg-[#041128] overflow-hidden">
        <Navbar />
        <div className="flex-1 flex flex-col mt-[57px] overflow-hidden">
          <ControlsBar
            onRefresh={isPortfolio ? refetchPortfolio : () => refetch()}
            isRefreshing={isPortfolio ? portfolioLoading : isFetching}
          />
          {isPortfolio && searchedWalletAddress && (
            <WalletCollectionSummary
              collections={portfolioCollections}
              walletAddress={searchedWalletAddress}
              isLoading={portfolioLoading}
              onRefresh={refetchPortfolio}
            />
          )}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <CollectionTable collections={sorted} isLoading={isLoadingAny} fullHeight />
          </div>
          <AppFooter />
        </div>
        {import.meta.env.DEV && isPortfolio && (
          <PortfolioDebugPanel
            searchedWalletAddress={searchedWalletAddress}
            isValidAddress={!!searchedWalletAddress}
            heliusKeyPresent={appConfig?.heliusKeyPresent ?? null}
            queryStatus={portfolioQuery.status}
            portfolioSource={portfolioSource}
            rawNftTotal={portfolioQuery.data?.total}
            mappedNftCount={sorted.length}
          />
        )}
        {import.meta.env.DEV && !isPortfolio && data && (
          <MarketDebugPanel
            source={data.source}
            rawCount={data.collections.length}
            collections={data.collections}
          />
        )}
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
        />
        <div className="flex-1 relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_#071d43_0%,_#041128_70%)] min-h-0">
          {isLoadingAny ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full border-4 border-[#16ff9d]/20 border-t-[#16ff9d] animate-spin" />
                <div className="text-white/40 font-medium tracking-[0.2em] text-xs uppercase">
                  {isPortfolio ? "Loading Wallet NFTs" : "Loading Universe"}
                </div>
              </div>
            </div>
          ) : marketUnavailable ? (
            <MarketUnavailable />
          ) : isPortfolio && (sorted.length === 0 || portfolioKeyMissing) ? (
            <PortfolioEmpty />
          ) : isPortfolio && sorted.length > 0 ? (
            <BubbleUniverse
              key={`portfolio-${searchedWalletAddress}-${sorted.map(c => c.id).join(',')}`}
              collections={sorted}
            />
          ) : !isPortfolio && sorted.length > 0 ? (
            <BubbleUniverse
              key={`${sortBy}-${searchQuery}-${sorted.map(c => c.id).join(',')}`}
              collections={sorted}
            />
          ) : null}

          {!isLoadingAny && noResults && !isPortfolio && !marketUnavailable && (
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
            {searchedWalletAddress && (
              <WalletCollectionSummary
                collections={portfolioCollections}
                walletAddress={searchedWalletAddress}
                isLoading={isLoadingAny}
                onRefresh={refetchPortfolio}
              />
            )}
            <CollectionTable collections={sorted} isLoading={isLoadingAny} freeFlow />
          </>
        ) : (
          <CollectionTable collections={sorted} isLoading={isLoadingAny} freeFlow />
        )}
        <AppFooter />
      </section>

      {import.meta.env.DEV && isPortfolio && (
        <PortfolioDebugPanel
          searchedWalletAddress={searchedWalletAddress}
          isValidAddress={!!searchedWalletAddress}
          heliusKeyPresent={appConfig?.heliusKeyPresent ?? null}
          queryStatus={portfolioQuery.status}
          portfolioSource={portfolioSource}
          rawNftTotal={portfolioQuery.data?.total}
          mappedNftCount={sorted.length}
        />
      )}
      {import.meta.env.DEV && !isPortfolio && data && (
        <MarketDebugPanel
          source={data.source}
          rawCount={data.collections.length}
          collections={data.collections}
        />
      )}
      <CollectionDrawer />
      <SettingsPanel />
      <MenuPanel />
    </div>
  );
}
