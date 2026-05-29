import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useMemo, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { NavTabs } from "@/components/NavTabs";
import { FilterRow } from "@/components/FilterRow";
import { BubbleUniverse } from "@/components/BubbleUniverse";
import { CollectionDrawer } from "@/components/CollectionDrawer";
import { NftTable } from "@/components/NftTable";
import { AppFooter } from "@/components/AppFooter";
import { SettingsPanel } from "@/components/SettingsPanel";
import { MenuPanel } from "@/components/MenuPanel";
import { useStore } from "@/store/useStore";
import { NFTCollection, DataSource } from "@/lib/types";
import { AlertTriangle, WifiOff, RefreshCw } from "lucide-react";

type ApiDataSource = DataSource | "unavailable" | string;

async function fetchCollections(limit: number): Promise<{ collections: NFTCollection[]; source: ApiDataSource }> {
  const res = await fetch(`/api/collections/trending?limit=${limit}`);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json() as Promise<{ collections: NFTCollection[]; source: ApiDataSource }>;
}

export default function AppPage() {
  const {
    sortBy, searchQuery, watchlistOnly, watchlist, hideZeroMovements,
  } = useStore();

  const { data: nftData, isLoading: isLoadingNft, isFetching: isFetchingNft, refetch: refetchNft } = useQuery({
    queryKey: ["collections", "trending"],
    queryFn: () => fetchCollections(150),
    refetchInterval: 60_000, staleTime: 55_000, placeholderData: keepPreviousData,
  });

  // ── Filtered collections (search / watchlist / hide-zero) ───────────────────
  const filteredNfts = useMemo((): NFTCollection[] => {
    const raw = nftData?.collections ?? [];
    return raw.filter(c => {
      if (searchQuery && !c.name.toLowerCase().includes(searchQuery.toLowerCase()) && !c.slug.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (watchlistOnly && !watchlist.includes(c.slug)) return false;
      if (hideZeroMovements && c.floorChange24h === 0) return false;
      return true;
    });
  }, [nftData?.collections, searchQuery, watchlistOnly, watchlist, hideZeroMovements]);

  const sortedNfts = useMemo(() => {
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
  }, [filteredNfts, sortBy]);

  // ── Bubble canvas data — NFT only (35–50 main movers on desktop) ────────────
  const bubbleCollections = useMemo((): NFTCollection[] => {
    return sortedNfts.slice(0, 45);
  }, [sortedNfts]);

  const isLoadingBubbles = isLoadingNft;
  const marketUnavailable = !isLoadingNft && nftData?.source === "unavailable";

  const handleRefresh = useCallback(() => { refetchNft(); }, [refetchNft]);

  const isRefreshing = isFetchingNft;

  return (
    <div className="bg-[#041128] min-h-screen">
      <Navbar />

      {/* Spacer for fixed header */}
      <div className="h-[64px] sm:h-[68px]" />

      <NavTabs />

      <FilterRow onRefresh={handleRefresh} isRefreshing={isRefreshing} />

      {/* Full-screen NFT bubble field — no hero copy, no overlays, no CTAs. */}
      <section
        id="nft-bubbles"
        className="relative w-full overflow-hidden"
        style={{
          height: "calc(100vh - 220px)",
          minHeight: 540,
          backgroundColor: "#041128",
          backgroundImage: [
            "radial-gradient(ellipse 55% 45% at 18% 28%, rgba(22,255,157,0.08) 0%, transparent 70%)",
            "radial-gradient(ellipse 50% 40% at 82% 72%, rgba(246,69,222,0.08) 0%, transparent 70%)",
            "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(7,29,67,0.45) 0%, rgba(4,17,40,0.92) 70%, #041128 100%)",
            "radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)",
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
      </section>

      {/* Stats ribbon */}
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="w-full flex items-center justify-between gap-4 py-2 border-t border-b border-white/[0.05] text-[12px] text-white/55">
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
