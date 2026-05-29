import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import { BadgeCheck, Star, X, ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { formatFloor, formatPercent, formatVolume, formatNumber, changeTextColor } from '@/lib/format';

const StatBox = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex flex-col items-center justify-center bg-[#0a1c3e] rounded-lg p-3 gap-1 border border-white/[0.06]">
    <div className="text-[10px] text-white/40 uppercase tracking-widest font-medium text-center">{label}</div>
    <div className="text-sm font-bold text-white text-center leading-tight">{value}</div>
  </div>
);

export function CollectionDrawer() {
  const {
    selectedCollection: collection,
    setSelectedCollection,
    isWatched, addToWatchlist, removeFromWatchlist,
  } = useStore();

  if (!collection) return null;

  const watched    = isWatched(collection.slug);
  const changeIsNull = collection.floorChange24h == null;
  const changeVal  = collection.floorChange24h ?? 0;
  const colorClass = changeTextColor(collection.floorChange24h);
  const ChangeIcon = changeIsNull ? Minus : changeVal > 0 ? TrendingUp : changeVal < 0 ? TrendingDown : Minus;
  const isPositive = changeVal >= 0;
  const meUrl      = collection.marketplaces?.magicEden ?? collection.marketplaceUrl ?? `https://magiceden.io/marketplace/${collection.slug}`;
  const offer      = collection.topOffer ?? null;
  const curr       = collection.floorCurrency ?? 'SOL';

  return (
    <>
      <AnimatePresence>
        {collection && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCollection(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />

            {/* Centered modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: 'spring', damping: 26, stiffness: 280, mass: 0.7 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            >
              <div
                className="relative w-full max-w-[440px] max-h-[90vh] bg-[#071d43] rounded-2xl border border-white/[0.08] shadow-2xl overflow-hidden overflow-y-auto pointer-events-auto"
                style={{ scrollbarWidth: 'none' }}
                onClick={(e) => e.stopPropagation()}
                data-testid="collection-drawer"
              >
                <div className="h-px w-full bg-white/10 sticky top-0 z-10" />

                {/* Header */}
                <div className="flex items-center justify-between px-5 pt-4 pb-2 sticky top-[3px] bg-[#071d43] z-10">
                  <button
                    onClick={() => (watched ? removeFromWatchlist(collection.slug) : addToWatchlist(collection.slug))}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                      watched
                        ? 'bg-[#f5a623]/10 border-[#f5a623]/40 text-[#f5a623]'
                        : 'bg-white/5 border-white/10 text-white/50 hover:text-white'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${watched ? 'fill-[#f5a623]' : ''}`} />
                    {watched ? 'Watching' : 'Watch'}
                  </button>
                  <button
                    onClick={() => setSelectedCollection(null)}
                    className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Avatar + name */}
                <div className="flex flex-col items-center px-5 pb-3">
                  <CollectionAvatar
                    src={collection.image}
                    name={collection.name}
                    size="xl"
                    className="border-4 border-[#071d43] shadow-xl mb-3"
                  />
                  <h2 className="text-lg font-black text-white flex items-center gap-1.5 text-center leading-tight">
                    {collection.name}
                    {collection.verified && <BadgeCheck className="w-4 h-4 text-[#16ff9d] shrink-0" />}
                  </h2>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-sm font-bold text-white">
                      {formatFloor(collection.floorPrice, curr)}
                    </span>
                    <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                      changeIsNull ? 'bg-white/[0.06] text-white/40' :
                      isPositive ? 'bg-[#16ff9d]/10 text-[#16ff9d]' : 'bg-[#f645de]/10 text-[#f645de]'
                    }`}>
                      <ChangeIcon className="w-3 h-3" />
                      {formatPercent(collection.floorChange24h)}
                    </span>
                  </div>
                </div>

                {/* Stats grid */}
                <div className="px-5 pb-3 grid grid-cols-3 gap-2">
                  <StatBox label="Supply"    value={collection.totalSupply?.toLocaleString() ?? '—'} />
                  <StatBox label="Floor"     value={formatFloor(collection.floorPrice, curr)} />
                  <StatBox label="Volume"    value={formatVolume(collection.volume24h, curr)} />
                  <StatBox label="Holders"   value={formatNumber(collection.holders)} />
                  <StatBox label="Top Offer" value={offer ? formatFloor(offer, curr) : '—'} />
                  <StatBox label="Listed"    value={collection.listedCount?.toLocaleString() ?? '—'} />
                </div>

                {/* CTA */}
                <div className="px-5 pb-5">
                  <Button
                    className="w-full bg-gradient-to-r from-[#16ff9d] to-[#0fd882] hover:opacity-90 text-[#071d43] font-bold h-10 rounded-xl text-sm gap-2"
                    onClick={() => window.open(meUrl, '_blank', 'noopener')}
                  >
                    View on Magic Eden
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
