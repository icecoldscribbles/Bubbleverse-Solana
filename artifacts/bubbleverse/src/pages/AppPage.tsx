import { useQuery } from "@tanstack/react-query";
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

type DataSource = "opensea" | "reservoir" | "coingecko" | "mock";

async function fetchCollections(limit: number): Promise<{ collections: NFTCollection[]; source: DataSource }> {
  try {
    const res = await fetch(`/api/collections/trending?limit=${limit}`);
    if (res.ok) {
      return res.json() as Promise<{ collections: NFTCollection[]; source: DataSource }>;
    }
  } catch {
    // fall through
  }
  return { collections: [], source: "mock" };
}

export default function AppPage() {
  const {
    sortBy, timeframe, viewMode,
    searchQuery, verifiedOnly, watchlistOnly, watchlist,
    hideZeroMovements,
  } = useStore();

  // Floor price is a current collection-level value — never timeframe-scoped.
  // Only the displayed % change and volume label vary by timeframe, which is
  // handled entirely in the frontend. Removing `timeframe` from the query key
  // prevents unnecessary re-fetches when the user switches timeframes.
  const { data, isLoading } = useQuery({
    queryKey: ["collections", "trending", sortBy],
    queryFn: () => fetchCollections(150),
    refetchInterval: 5 * 60_000,
    staleTime: 4 * 60_000,
  });

  const filtered = (data?.collections ?? []).filter((c) => {
    if (searchQuery && !c.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !c.slug.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (verifiedOnly && !c.verified) return false;
    if (watchlistOnly && !watchlist.includes(c.slug)) return false;
    if (hideZeroMovements && c.floorChange24h === 0) return false;
    return true;
  });

  return (
    <div className="h-[100dvh] flex flex-col bg-[#041128] overflow-hidden">
      <Navbar />

      <div className="flex-1 flex flex-col mt-[57px] overflow-hidden">
        <ControlsBar source={data?.source ?? null} />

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
                ) : (
                  <BubbleUniverse collections={filtered} />
                )}
                {!isLoading && filtered.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center">
                      <div className="text-4xl mb-3">🔭</div>
                      <div className="text-white/50 text-sm">No collections match your filters.</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom data table */}
              <CollectionTable collections={filtered} isLoading={isLoading} />
            </>
          ) : (
            /* List-only mode */
            <div className="flex-1 overflow-hidden flex flex-col">
              <CollectionTable collections={filtered} isLoading={isLoading} />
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
