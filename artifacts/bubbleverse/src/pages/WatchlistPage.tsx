import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { CollectionAvatar } from "@/components/CollectionAvatar";
import { CollectionDrawer } from "@/components/CollectionDrawer";
import { useStore } from "@/store/useStore";
import { NFTCollection } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Star } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { formatFloor, formatPercent, formatVolume, changeTextColor } from "@/lib/format";

export default function WatchlistPage() {
  const { watchlist, isWatched, addToWatchlist, removeFromWatchlist, setSelectedCollection } = useStore();

  const { data, isLoading } = useQuery({
    queryKey: ["collections", "watchlist", watchlist],
    queryFn: async () => {
      const res = await fetch(`/api/collections/trending?limit=100&sortBy=volume24h`);
      if (!res.ok) return { collections: [] };
      const json = await res.json();
      return {
        collections: json.collections.filter((c: NFTCollection) =>
          watchlist.includes(c.slug)
        ) as NFTCollection[],
      };
    },
    enabled: watchlist.length > 0,
  });

  const toggleWatch = (e: React.MouseEvent, collection: NFTCollection) => {
    e.stopPropagation();
    if (isWatched(collection.slug)) removeFromWatchlist(collection.slug);
    else addToWatchlist(collection.slug);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#041128]">
      <Navbar />
      <main className="flex-1 p-6 mt-[57px] max-w-5xl mx-auto w-full">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <Star className="w-5 h-5 text-[#f5a623]" />
            <h1 className="text-2xl font-black text-white tracking-tight">Your Watchlist</h1>
          </div>
          <p className="text-white/40 text-sm">Collections you're tracking. Click any row to explore.</p>
        </div>

        {watchlist.length === 0 ? (
          <div className="bg-[#071d43] rounded-2xl border border-white/[0.07] p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-[#f5a623]/10 border border-[#f5a623]/20 flex items-center justify-center mb-4">
              <Star className="w-7 h-7 text-[#f5a623]/50" />
            </div>
            <h2 className="text-lg font-bold text-white mb-2">No collections saved yet</h2>
            <p className="text-white/40 text-sm mb-6 max-w-xs">
              Explore the universe and star collections to track them here.
            </p>
            <Link href="/app">
              <Button className="bg-[#16ff9d] text-[#071d43] hover:bg-[#12e08a] font-bold">
                Explore Collections
              </Button>
            </Link>
          </div>
        ) : (
          <div className="bg-[#071d43] rounded-2xl border border-white/[0.07] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-[#041128]/60 border-b border-white/[0.06]">
                    <th className="px-4 py-3 text-[10px] text-white/30 uppercase tracking-widest font-medium">Collection</th>
                    <th className="px-4 py-3 text-[10px] text-white/30 uppercase tracking-widest font-medium text-right">Floor</th>
                    <th className="px-4 py-3 text-[10px] text-white/30 uppercase tracking-widest font-medium text-right">24h Chg</th>
                    <th className="px-4 py-3 text-[10px] text-white/30 uppercase tracking-widest font-medium text-right">Vol 24h</th>
                    <th className="px-4 py-3 text-[10px] text-white/30 uppercase tracking-widest font-medium text-right">Listed</th>
                    <th className="px-4 py-3 text-[10px] text-white/30 uppercase tracking-widest font-medium text-center w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading
                    ? Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i} className="border-b border-white/[0.03]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Skeleton className="w-8 h-8 rounded-full bg-white/5 shrink-0" />
                            <Skeleton className="h-3 w-28 bg-white/5" />
                          </div>
                        </td>
                        <td className="px-4 py-3"><Skeleton className="h-3 w-16 bg-white/5 ml-auto" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-3 w-12 bg-white/5 ml-auto" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-3 w-16 bg-white/5 ml-auto" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-3 w-10 bg-white/5 ml-auto" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-3 w-4 bg-white/5 mx-auto" /></td>
                      </tr>
                    ))
                    : data?.collections.map((collection) => {
                      const watched = isWatched(collection.slug);
                      const chgClass = changeTextColor(collection.floorChange24h);
                      return (
                        <tr
                          key={collection.id}
                          onClick={() => setSelectedCollection(collection)}
                          className="border-b border-white/[0.03] hover:bg-white/[0.04] cursor-pointer transition-colors group"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <CollectionAvatar src={collection.image} name={collection.name} size="sm" className="shrink-0" />
                              <span className="font-semibold text-white text-xs">{collection.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-white/80 font-medium text-xs text-right tabular-nums">
                            {formatFloor(collection.floorPrice, collection.floorCurrency)}
                          </td>
                          <td className={`px-4 py-3 font-semibold text-xs text-right tabular-nums ${chgClass}`}>
                            {formatPercent(collection.floorChange24h)}
                          </td>
                          <td className="px-4 py-3 text-white/60 text-xs text-right tabular-nums">
                            {formatVolume(collection.volume24h, collection.floorCurrency)}
                          </td>
                          <td className="px-4 py-3 text-white/50 text-xs text-right tabular-nums">
                            {collection.listedCount?.toLocaleString() ?? "—"}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={(e) => toggleWatch(e, collection)}
                              className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
                              title={watched ? "Remove from watchlist" : "Add to watchlist"}
                            >
                              <Star className={`w-3.5 h-3.5 ${watched ? "fill-[#f5a623] text-[#f5a623]" : "text-white/40 opacity-0 group-hover:opacity-100"}`} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <CollectionDrawer />
    </div>
  );
}
