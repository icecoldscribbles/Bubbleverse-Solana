import { useQuery } from "@tanstack/react-query";
import { useMemo, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { ControlsBar } from "@/components/ControlsBar";
import { BubbleUniverse } from "@/components/BubbleUniverse";
import { CollectionDrawer } from "@/components/CollectionDrawer";
import { CollectionTable } from "@/components/CollectionTable";
import { AppFooter } from "@/components/AppFooter";
import { SettingsPanel } from "@/components/SettingsPanel";
import { MenuPanel } from "@/components/MenuPanel";
import { useStore } from "@/store/useStore";
import { NFTCollection } from "@/lib/types";

type DataSource = "magiceden" | "mock" | "opensea" | "reservoir" | "coingecko";

async function fetchCollections(limit: number): Promise<{ collections: NFTCollection[]; source: DataSource }> {
  try {
    const res = await fetch(`/api/collections/trending?limit=${limit}`);
    if (res.ok) {
      return res.json() as Promise<{ collections: NFTCollection[]; source: DataSource }>;
    }
  } catch { /* fall through */ }
  return { collections: [], source: "mock" };
}

async function fetchWalletHoldings(address: string): Promise<{ collections: string[]; source: string }> {
  try {
    const res = await fetch(`/api/wallet/${address}/holdings`);
    if (res.ok) return res.json();
  } catch { /* ignore */ }
  return { collections: [], source: "none" };
}

export default function AppPage() {
  const {
    sortBy, timeframe, viewMode,
    searchQuery, watchlistOnly, watchlist,
    hideZeroMovements,
    walletAddress, walletCollections, setWalletCollections,
    myBubbleVerse,
  } = useStore();

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["collections", "trending"],
    queryFn: () => fetchCollections(150),
    refetchInterval: 60_000,   // auto-refresh every 60 seconds
    staleTime: 55_000,
  });

  const walletQuery = useQuery({
    queryKey: ["wallet", walletAddress],
    queryFn: () => fetchWalletHoldings(walletAddress!),
    enabled: !!walletAddress,
    staleTime: 2 * 60_000,
  });

  useEffect(() => {
    if (walletQuery.data?.collections) {
      setWalletCollections(walletQuery.data.collections);
    }
  }, [walletQuery.data, setWalletCollections]);

  const filtered = useMemo(() => {
    const raw = data?.collections ?? [];
    return raw.filter((c) => {
      if (searchQuery &&
          !c.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !c.slug.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (watchlistOnly && !watchlist.includes(c.slug)) return false;
      if (hideZeroMovements && c.floorChange24h === 0) return false;
      if (myBubbleVerse && walletCollections.length > 0 && !walletCollections.includes(c.slug)) return false;
      return true;
    });
  }, [data?.collections, searchQuery, watchlistOnly, watchlist, hideZeroMovements, myBubbleVerse, walletCollections]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    if (sortBy === "gainers")     arr.sort((a, b) => (b.floorChange24h ?? -999) - (a.floorChange24h ?? -999));
    else if (sortBy === "losers") arr.sort((a, b) => (a.floorChange24h ?? 999)  - (b.floorChange24h ?? 999));
    else if (sortBy === "floorPrice")  arr.sort((a, b) => (b.floorPrice  ?? 0) - (a.floorPrice  ?? 0));
    else if (sortBy === "listedCount") arr.sort((a, b) => (b.listedCount ?? 0) - (a.listedCount ?? 0));
    else arr.sort((a, b) => (b.volume24h ?? 0) - (a.volume24h ?? 0));
    return arr;
  }, [filtered, sortBy]);

  const noResults = !isLoading && sorted.length === 0;
  const noWalletNFTs = myBubbleVerse && walletAddress && walletCollections.length === 0 && !walletQuery.isLoading;

  return (
    <div className="h-[100dvh] flex flex-col bg-[#041128] overflow-hidden">
      <Navbar />

      <div className="flex-1 flex flex-col mt-[57px] overflow-hidden">
        <ControlsBar
          source={data?.source ?? null}
          onRefresh={() => refetch()}
          isRefreshing={isFetching}
        />

        {/* Body: bubbles + table + footer */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {viewMode === "bubbles" ? (
            <>
              {/* Full-width bubble canvas */}
              <div className="flex-1 relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_#071d43_0%,_#041128_70%)] min-h-0">
                {isLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 rounded-full border-4 border-[#16ff9d]/20 border-t-[#16ff9d] animate-spin" />
                      <div className="text-white/40 font-medium tracking-[0.2em] text-xs uppercase">
                        Loading Universe
                      </div>
                    </div>
                  </div>
                ) : noWalletNFTs ? (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center max-w-xs px-4">
                      <div className="text-4xl mb-3">🎒</div>
                      <div className="text-white/60 text-sm font-medium mb-1">No Solana NFT collections found in this wallet yet.</div>
                      <div className="text-white/30 text-xs">Try buying some on Magic Eden!</div>
                    </div>
                  </div>
                ) : (
                  <BubbleUniverse collections={sorted} />
                )}
                {!isLoading && noResults && !noWalletNFTs && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center">
                      <div className="text-4xl mb-3">🔭</div>
                      <div className="text-white/50 text-sm">No collections match your filters.</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom data table */}
              <CollectionTable collections={sorted} isLoading={isLoading} />
            </>
          ) : (
            <div className="flex-1 overflow-hidden flex flex-col">
              <CollectionTable collections={sorted} isLoading={isLoading} />
            </div>
          )}

          <AppFooter />
        </div>
      </div>

      {/* Overlays */}
      <CollectionDrawer />
      <SettingsPanel />
      <MenuPanel />
    </div>
  );
}
