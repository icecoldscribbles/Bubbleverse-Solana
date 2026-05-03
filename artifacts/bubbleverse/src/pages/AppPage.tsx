import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { ControlsBar } from "@/components/ControlsBar";
import { BubbleUniverse } from "@/components/BubbleUniverse";
import { CollectionList } from "@/components/CollectionList";
import { CollectionDrawer } from "@/components/CollectionDrawer";
import { useStore } from "@/store/useStore";
import { NFTCollection } from "@/lib/types";

export default function AppPage() {
  const { sortBy, timeframe, viewMode, searchQuery } = useStore();
  
  const { data, isLoading } = useQuery({
    queryKey: ['collections', 'trending', sortBy, timeframe],
    queryFn: async () => {
      const res = await fetch(`/api/collections/trending?limit=50&sortBy=${sortBy}`);
      if (!res.ok) return { collections: [], source: null };
      return res.json() as Promise<{ collections: NFTCollection[]; source: 'opensea' | 'mock' }>;
    },
    refetchInterval: 30000,
  });

  const filteredCollections = data?.collections.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.slug.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="h-[100dvh] flex flex-col bg-[#041128] overflow-hidden">
      <Navbar />
      <div className="flex-1 flex flex-col mt-16 overflow-hidden">
        <ControlsBar source={data?.source || null} />
        
        <div className="flex-1 flex relative overflow-hidden">
          <CollectionList collections={filteredCollections} isLoading={isLoading} />
          
          <div className="flex-1 relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#071d43] to-[#041128]">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-full border-4 border-[#16ff9d]/20 border-t-[#16ff9d] animate-spin" />
                  <div className="text-white/50 font-medium tracking-widest text-sm uppercase">LOADING UNIVERSE</div>
                </div>
              </div>
            ) : viewMode === 'bubbles' ? (
              <BubbleUniverse collections={filteredCollections} />
            ) : (
              <div className="h-full overflow-auto p-6 md:hidden">
                <CollectionList collections={filteredCollections} isLoading={isLoading} />
              </div>
            )}
          </div>
        </div>
      </div>
      
      <CollectionDrawer />
    </div>
  );
}