import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import { BadgeCheck, Star, X, ExternalLink, Activity, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

const formatNum = (num: number | null | undefined) => {
  if (num == null) return '-';
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return num.toString();
};

export function CollectionDrawer() {
  const { selectedCollection: collection, setSelectedCollection, isWatched, addToWatchlist, removeFromWatchlist } = useStore();

  if (!collection) return null;

  const watched = isWatched(collection.slug);

  const handleWatchlist = () => {
    if (watched) removeFromWatchlist(collection.slug);
    else addToWatchlist(collection.slug);
  };

  return (
    <AnimatePresence>
      {collection && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCollection(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-16 right-0 bottom-0 w-full md:w-[420px] bg-[rgba(7,29,67,0.9)] backdrop-blur-xl border-l border-white/10 shadow-2xl z-50 overflow-y-auto"
            data-testid="collection-drawer"
          >
            <div className="relative h-32 md:h-48 w-full bg-gradient-to-r from-[#0f2245] to-[#162a5c]">
              {collection.banner && (
                <img src={collection.banner} alt="Banner" className="w-full h-full object-cover opacity-80" />
              )}
              <div className="absolute top-4 right-4 flex gap-2">
                <button 
                  onClick={() => setSelectedCollection(null)}
                  className="p-2 bg-black/50 hover:bg-black/80 rounded-full text-white backdrop-blur transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="px-6 pb-6 relative -mt-12 md:-mt-16">
              <div className="flex justify-between items-end mb-4">
                <CollectionAvatar 
                  src={collection.image} 
                  name={collection.name} 
                  size="xl" 
                  className="border-4 border-[#071d43] shadow-lg"
                />
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleWatchlist}
                    className="bg-[#0f2245] border-white/10 hover:bg-white/10 hover:text-white"
                  >
                    <Star className={`w-4 h-4 mr-2 ${watched ? 'fill-[#f5a623] text-[#f5a623]' : ''}`} />
                    {watched ? 'Watched' : 'Watchlist'}
                  </Button>
                </div>
              </div>

              <div className="mb-6">
                <h2 className="text-2xl font-black text-white flex items-center gap-2">
                  {collection.name}
                  {collection.verified && <BadgeCheck className="w-5 h-5 text-[#16ff9d]" />}
                </h2>
                <div className="text-[#6193ea] text-sm mt-1 capitalize">{collection.chain} Network</div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-[#0f2245] p-3 rounded-lg border border-white/5">
                  <div className="text-white/50 text-xs mb-1">Floor Price</div>
                  <div className="text-lg font-bold text-white">
                    {collection.floorPrice} {collection.floorCurrency || 'ETH'}
                  </div>
                </div>
                <div className="bg-[#0f2245] p-3 rounded-lg border border-white/5">
                  <div className="text-white/50 text-xs mb-1">24h Change</div>
                  <div className={`text-lg font-bold ${(collection.floorChange24h || 0) >= 0 ? 'text-[#16ff9d]' : 'text-[#f645de]'}`}>
                    {(collection.floorChange24h || 0) > 0 ? '+' : ''}{(collection.floorChange24h || 0).toFixed(2)}%
                  </div>
                </div>
                <div className="bg-[#0f2245] p-3 rounded-lg border border-white/5">
                  <div className="text-white/50 text-xs mb-1">24h Volume</div>
                  <div className="text-lg font-bold text-white">{formatNum(collection.volume24h)}</div>
                </div>
                <div className="bg-[#0f2245] p-3 rounded-lg border border-white/5">
                  <div className="text-white/50 text-xs mb-1">Sales (24h)</div>
                  <div className="text-lg font-bold text-white">{formatNum(collection.sales24h)}</div>
                </div>
                <div className="bg-[#0f2245] p-3 rounded-lg border border-white/5">
                  <div className="text-white/50 text-xs mb-1">Listed / Supply</div>
                  <div className="text-lg font-bold text-white">
                    {formatNum(collection.listedCount)} / {formatNum(collection.totalSupply)}
                  </div>
                </div>
                <div className="bg-[#0f2245] p-3 rounded-lg border border-white/5">
                  <div className="text-white/50 text-xs mb-1 flex items-center gap-1">
                    Bubble Score <Info className="w-3 h-3" />
                  </div>
                  <div className="text-lg font-bold text-[#f5a623]">{collection.bubbleScore || '-'}</div>
                </div>
              </div>

              {collection.description && (
                <div className="mb-6">
                  <h3 className="text-white font-bold mb-2">About</h3>
                  <p className="text-sm text-white/70 leading-relaxed">
                    {collection.description.length > 200 
                      ? `${collection.description.substring(0, 200)}...` 
                      : collection.description}
                  </p>
                </div>
              )}

              <Button 
                className="w-full bg-[#16ff9d] hover:bg-[#12e08a] text-[#071d43] font-bold py-6 text-lg"
                onClick={() => window.open(collection.marketplaceUrl || `https://opensea.io/collection/${collection.slug}`, '_blank')}
              >
                View on OpenSea
                <ExternalLink className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
