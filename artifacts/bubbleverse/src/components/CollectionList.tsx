import { NFTCollection } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import { Star, ShoppingBag } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { formatFloor, formatPercent, changeTextColor } from '@/lib/format';
import { getMagicEdenBuyUrl } from '@/lib/magiceden';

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
          <div key={i} className="flex items-center px-3 py-3.5 gap-3 border-b border-white/[0.04]">
            <Skeleton className="w-11 h-11 rounded-full bg-white/5 shrink-0" />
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
        const watched = isWatched(collection.slug);
        const buyUrl = getMagicEdenBuyUrl(collection);

        return (
          <div
            key={collection.id}
            onClick={() => setSelectedCollection(collection)}
            className={`group flex items-center px-3 py-3.5 gap-3 cursor-pointer border-b border-white/[0.04] transition-colors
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
              <div className="text-sm font-semibold text-white truncate leading-tight">{collection.name}</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] text-white/40">
                  {formatFloor(collection.floorPrice, collection.floorCurrency)}
                </span>
                <span className={`text-[10px] font-semibold ${changeTextColor(collection.floorChange24h)}`}>
                  {formatPercent(collection.floorChange24h)}
                </span>
              </div>
            </div>

            {/* Watchlist + Buy — show on hover */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              <button
                onClick={(e) => handleWatchlist(e, collection.slug)}
                className={`p-1 rounded-full transition-all ${isSelected ? 'opacity-100' : ''}`}
              >
                <Star className={`w-3 h-3 ${watched ? 'fill-[#f5a623] text-[#f5a623]' : 'text-white/30 hover:text-white/70'}`} />
              </button>
              <a
                href={buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                title="Buy on Magic Eden"
                className="p-1 rounded-full text-[#16ff9d]/60 hover:text-[#16ff9d] hover:bg-[#16ff9d]/10 transition-all"
              >
                <ShoppingBag className="w-3 h-3" />
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}
