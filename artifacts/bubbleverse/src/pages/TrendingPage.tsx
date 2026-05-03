import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { CollectionAvatar } from "@/components/CollectionAvatar";
import { useStore } from "@/store/useStore";
import { NFTCollection } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Star } from "lucide-react";
import { formatFloor, formatPercent, formatVolume, changeTextColor } from "@/lib/format";

export default function TrendingPage() {
  const { isWatched, addToWatchlist, removeFromWatchlist } = useStore();
  
  const { data, isLoading } = useQuery({
    queryKey: ['collections', 'trending', 'volume24h', '24h'],
    queryFn: async () => {
      const res = await fetch(`/api/collections/trending?limit=100&sortBy=volume24h`);
      if (!res.ok) return { collections: [] };
      return res.json() as Promise<{ collections: NFTCollection[] }>;
    },
  });

  const handleWatchlist = (collection: NFTCollection) => {
    if (isWatched(collection.slug)) removeFromWatchlist(collection.slug);
    else addToWatchlist(collection.slug);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#041128]">
      <Navbar />
      <main className="flex-1 p-6 mt-16 max-w-6xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Trending Collections</h1>
          <p className="text-white/60">Top NFT collections ranked by 24h volume.</p>
        </div>

        <div className="bg-[#071d43] rounded-xl border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-white/50 uppercase bg-[#0f2245] border-b border-white/10">
                <tr>
                  <th className="px-6 py-4 font-medium">#</th>
                  <th className="px-6 py-4 font-medium">Collection</th>
                  <th className="px-6 py-4 font-medium text-right">Floor Price</th>
                  <th className="px-6 py-4 font-medium text-right">24h Change</th>
                  <th className="px-6 py-4 font-medium text-right">24h Volume</th>
                  <th className="px-6 py-4 font-medium text-right">Sales</th>
                  <th className="px-6 py-4 font-medium text-center">Score</th>
                  <th className="px-6 py-4 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  Array.from({ length: 10 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><Skeleton className="h-4 w-4 bg-white/5" /></td>
                      <td className="px-6 py-4 flex items-center gap-3">
                        <Skeleton className="w-10 h-10 rounded-full bg-white/5" />
                        <Skeleton className="h-4 w-32 bg-white/5" />
                      </td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-16 bg-white/5 ml-auto" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-12 bg-white/5 ml-auto" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-16 bg-white/5 ml-auto" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-12 bg-white/5 ml-auto" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-8 bg-white/5 mx-auto" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-4 bg-white/5 mx-auto" /></td>
                    </tr>
                  ))
                ) : (
                  data?.collections.map((collection, i) => {
                    const watched = isWatched(collection.slug);
                    return (
                      <tr key={collection.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 text-white/50">{i + 1}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <CollectionAvatar src={collection.image} name={collection.name} size="md" />
                            <div>
                              <div className="font-bold text-white">{collection.name}</div>
                              <div className="text-xs text-white/40 capitalize">{collection.chain}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-medium text-white text-right">
                          {formatFloor(collection.floorPrice, collection.floorCurrency)}
                        </td>
                        <td className={`px-6 py-4 font-bold text-right ${changeTextColor(collection.floorChange24h)}`}>
                          {formatPercent(collection.floorChange24h)}
                        </td>
                        <td className="px-6 py-4 text-white text-right font-medium">
                          {formatVolume(collection.volume24h, collection.floorCurrency)}
                        </td>
                        <td className="px-6 py-4 text-white/70 text-right">
                          {collection.sales24h ?? 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-block px-2 py-1 bg-[#0f2245] text-[#f5a623] rounded-md font-bold text-xs border border-white/5">
                            {collection.bubbleScore ?? 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => handleWatchlist(collection)}
                            className="p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                          >
                            <Star className={`w-5 h-5 ${watched ? 'fill-[#f5a623] text-[#f5a623]' : ''}`} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
