import { NFTCollection } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import { Star } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface CollectionListProps {
  collections: NFTCollection[];
  isLoading: boolean;
}

export function CollectionList({ collections, isLoading }: CollectionListProps) {
  const { selectedCollection, setSelectedCollection, isWatched, addToWatchlist, removeFromWatchlist } = useStore();

  const handleWatchlist = (e: React.MouseEvent, slug: string) => {
    e.stopPropagation();
    if (isWatched(slug)) {
      removeFromWatchlist(slug);
    } else {
      addToWatchlist(slug);
    }
  };

  if (isLoading) {
    return (
      <div className="w-[280px] h-full bg-[#071d43]/50 border-r border-white/5 flex flex-col hidden md:flex">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="flex items-center p-3 gap-3 border-b border-white/5">
            <Skeleton className="w-10 h-10 rounded-full bg-white/5" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-24 bg-white/5" />
              <Skeleton className="h-3 w-16 bg-white/5" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-[280px] h-full bg-[#071d43]/50 border-r border-white/5 flex flex-col overflow-y-auto hidden md:flex scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
      {collections.map(collection => {
        const isSelected = selectedCollection?.id === collection.id;
        const change = collection.floorChange24h || 0;
        const watched = isWatched(collection.slug);

        return (
          <div
            key={collection.id}
            onClick={() => setSelectedCollection(collection)}
            className={`flex items-center p-3 gap-3 cursor-pointer border-b border-white/5 transition-colors
              ${isSelected ? 'bg-[rgba(22,255,157,0.1)] border-l-2 border-l-[#16ff9d]' : 'hover:bg-white/5 border-l-2 border-l-transparent'}
            `}
            data-testid={`list-item-${collection.slug}`}
          >
            <CollectionAvatar src={collection.image} name={collection.name} size="md" />
            
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-white truncate">{collection.name}</div>
              <div className="text-xs text-white/50 flex items-center gap-2">
                <span>{collection.floorPrice} {collection.floorCurrency || 'ETH'}</span>
                <span className={change > 0 ? 'text-[#16ff9d]' : change < 0 ? 'text-[#f645de]' : 'text-white/50'}>
                  {change > 0 ? '+' : ''}{change.toFixed(2)}%
                </span>
              </div>
            </div>

            <button 
              onClick={(e) => handleWatchlist(e, collection.slug)}
              className="p-1.5 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors"
            >
              <Star className={`w-4 h-4 ${watched ? 'fill-[#f5a623] text-[#f5a623]' : ''}`} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
