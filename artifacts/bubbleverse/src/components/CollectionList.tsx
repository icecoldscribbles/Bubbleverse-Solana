import { NFTCollection } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import { Star } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface CollectionListProps {
  collections: NFTCollection[];
  isLoading: boolean;
  fullWidth?: boolean;
}

export function CollectionList({ collections, isLoading, fullWidth = false }: CollectionListProps) {
  const { selectedCollection, setSelectedCollection, isWatched, addToWatchlist, removeFromWatchlist } = useStore();

  const containerClass = fullWidth
    ? 'w-full h-full bg-[#041128]'
    : 'w-[260px] shrink-0 h-full bg-[#071d43]/40 border-r border-white/[0.06] hidden md:flex flex-col';

  const handleWatchlist = (e: React.MouseEvent, slug: string) => {
    e.stopPropagation();
    if (isWatched(slug)) removeFromWatchlist(slug);
    else addToWatchlist(slug);
  };

  if (isLoading) {
    return (
      <div className={`${containerClass} flex flex-col overflow-hidden`}>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="flex items-center px-3 py-2.5 gap-3 border-b border-white/[0.04]">
            <Skeleton className="w-9 h-9 rounded-full bg-white/5 shrink-0" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-3 w-24 bg-white/5" />
              <Skeleton className="h-2.5 w-16 bg-white/5" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`${containerClass} overflow-y-auto flex-col`}
      style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.08) transparent' }}>
      {/* Header */}
      <div className="sticky top-0 bg-[#071d43] px-3 py-2 border-b border-white/[0.06] shrink-0 z-10">
        <span className="text-[10px] font-semibold text-white/40 uppercase tracking-widest">
          Collections ({collections.length})
        </span>
      </div>

      {collections.map((collection, idx) => {
        const isSelected = selectedCollection?.id === collection.id;
        const change = collection.floorChange24h ?? 0;
        const watched = isWatched(collection.slug);

        return (
          <div
            key={collection.id}
            onClick={() => setSelectedCollection(collection)}
            className={`group flex items-center px-3 py-2 gap-2.5 cursor-pointer border-b border-white/[0.04] transition-colors
              ${isSelected
                ? 'bg-[rgba(22,255,157,0.07)] border-l-2 border-l-[#16ff9d]'
                : 'hover:bg-white/[0.04] border-l-2 border-l-transparent'
              }`}
            data-testid={`list-item-${collection.slug}`}
          >
            {/* Rank */}
            <span className="text-[10px] text-white/20 w-4 text-right shrink-0 font-mono">{idx + 1}</span>

            <CollectionAvatar src={collection.image} name={collection.name} size="sm" className="shrink-0" />

            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white truncate leading-tight">{collection.name}</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] text-white/40">
                  {collection.floorPrice != null ? `${collection.floorPrice} ${collection.floorCurrency ?? 'ETH'}` : '—'}
                </span>
                <span className={`text-[10px] font-semibold ${change > 0 ? 'text-[#16ff9d]' : change < 0 ? 'text-[#f645de]' : 'text-white/40'}`}>
                  {change > 0 ? '+' : ''}{change.toFixed(2)}%
                </span>
              </div>
            </div>

            <button
              onClick={(e) => handleWatchlist(e, collection.slug)}
              className={`p-1 rounded-full transition-all shrink-0 opacity-0 group-hover:opacity-100 ${isSelected ? 'opacity-100' : ''}`}
            >
              <Star className={`w-3.5 h-3.5 ${watched ? 'fill-[#f5a623] text-[#f5a623]' : 'text-white/30 hover:text-white/70'}`} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
