import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import { BadgeCheck, Star, X, ExternalLink, Copy, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

const fmt = (num: number | null | undefined, decimals = 2) => {
  if (num == null) return '—';
  if (num >= 1e9) return (num / 1e9).toFixed(decimals) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(decimals) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(decimals) + 'K';
  return num.toFixed(decimals);
};

const fmtInt = (num: number | null | undefined) => {
  if (num == null) return '—';
  return num.toLocaleString();
};

function StatBox({ label, value, accent }: { label: string; value: React.ReactNode; accent?: string }) {
  return (
    <div className="bg-[#0a1e40] rounded-xl p-3 border border-white/[0.06] flex flex-col gap-1">
      <div className="text-[10px] text-white/40 uppercase tracking-wider font-medium">{label}</div>
      <div className={`text-sm font-bold leading-tight ${accent ?? 'text-white'}`}>{value}</div>
    </div>
  );
}

export function CollectionDrawer() {
  const {
    selectedCollection: collection,
    setSelectedCollection,
    isWatched, addToWatchlist, removeFromWatchlist,
  } = useStore();

  if (!collection) return null;

  const watched = isWatched(collection.slug);
  const change = collection.floorChange24h ?? 0;
  const changeColor = change > 0 ? 'text-[#16ff9d]' : change < 0 ? 'text-[#f645de]' : 'text-white/50';
  const ChangeIcon = change > 0 ? TrendingUp : change < 0 ? TrendingDown : Minus;

  const openSeaUrl = collection.marketplaces?.openSea ?? collection.marketplaceUrl ?? `https://opensea.io/collection/${collection.slug}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(openSeaUrl).catch(() => {});
  };

  return (
    <AnimatePresence>
      {collection && (
        <>
          {/* Backdrop (mobile) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCollection(null)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 md:hidden"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 240, mass: 0.8 }}
            className="fixed top-[57px] right-0 bottom-0 w-full md:w-[400px] bg-[#06182e] border-l border-white/[0.07] shadow-2xl z-50 overflow-y-auto flex flex-col"
            style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.08) transparent' }}
            data-testid="collection-drawer"
          >
            {/* Banner */}
            <div className="relative h-28 shrink-0 bg-gradient-to-r from-[#0a1e40] to-[#162a5c] overflow-hidden">
              {collection.banner && (
                <img
                  src={collection.banner}
                  alt=""
                  className="w-full h-full object-cover opacity-60"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#06182e]/80 to-transparent" />
              <button
                onClick={() => setSelectedCollection(null)}
                className="absolute top-3 right-3 p-1.5 bg-black/50 hover:bg-black/80 rounded-full text-white/80 hover:text-white backdrop-blur-sm transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Header info */}
            <div className="px-5 pb-4 relative -mt-10 flex-1">
              <div className="flex items-end justify-between mb-4">
                <CollectionAvatar
                  src={collection.image}
                  name={collection.name}
                  size="xl"
                  className="border-4 border-[#06182e] shadow-xl"
                />
                <div className="flex gap-2 pb-1">
                  <button
                    onClick={handleCopyLink}
                    title="Copy OpenSea link"
                    className="p-2 bg-[#0a1e40] hover:bg-white/10 rounded-lg border border-white/[0.08] text-white/50 hover:text-white transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => watched ? removeFromWatchlist(collection.slug) : addToWatchlist(collection.slug)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-all ${
                      watched
                        ? 'bg-[#f5a623]/10 border-[#f5a623]/40 text-[#f5a623]'
                        : 'bg-[#0a1e40] border-white/[0.08] text-white/60 hover:text-white'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${watched ? 'fill-[#f5a623]' : ''}`} />
                    {watched ? 'Watching' : 'Watch'}
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <h2 className="text-xl font-black text-white flex items-center gap-2 leading-tight">
                  {collection.name}
                  {collection.verified && (
                    <BadgeCheck className="w-5 h-5 text-[#16ff9d] shrink-0" />
                  )}
                </h2>
                <div className="text-xs text-[#6193ea] mt-0.5 capitalize">{collection.chain} Network</div>
                {collection.description && (
                  <p className="text-xs text-white/50 leading-relaxed mt-2 line-clamp-3">
                    {collection.description}
                  </p>
                )}
              </div>

              {/* Price + change highlight */}
              <div className="flex items-center gap-3 mb-4 p-3 bg-[#0a1e40] rounded-xl border border-white/[0.06]">
                <div>
                  <div className="text-[10px] text-white/40 uppercase tracking-wider mb-0.5">Floor Price</div>
                  <div className="text-lg font-black text-white">
                    {collection.floorPrice != null ? `${collection.floorPrice} ${collection.floorCurrency ?? 'ETH'}` : '—'}
                  </div>
                </div>
                <div className={`flex items-center gap-1.5 ml-auto px-3 py-1.5 rounded-lg ${change > 0 ? 'bg-[#16ff9d]/10' : change < 0 ? 'bg-[#f645de]/10' : 'bg-white/5'}`}>
                  <ChangeIcon className={`w-4 h-4 ${changeColor}`} />
                  <span className={`text-base font-black ${changeColor}`}>
                    {change > 0 ? '+' : ''}{change.toFixed(2)}%
                  </span>
                </div>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <StatBox label="24h Volume" value={`${fmt(collection.volume24h)} ${collection.floorCurrency ?? 'ETH'}`} />
                <StatBox label="7d Volume" value={`${fmt(collection.volume7d)} ${collection.floorCurrency ?? 'ETH'}`} />
                <StatBox label="30d Volume" value={`${fmt(collection.volume30d)} ${collection.floorCurrency ?? 'ETH'}`} />
                <StatBox label="24h Sales" value={fmtInt(collection.sales24h)} />
                <StatBox label="Listed / Supply" value={
                  <span>
                    <span className="text-white">{fmtInt(collection.listedCount)}</span>
                    <span className="text-white/40"> / {fmtInt(collection.totalSupply)}</span>
                  </span>
                } />
                <StatBox label="Holders" value={fmtInt(collection.holders)} />
                <StatBox label="Mkt Cap Est." value={
                  collection.marketCapEstimate != null
                    ? `${fmt(collection.marketCapEstimate)} ${collection.floorCurrency ?? 'ETH'}`
                    : '—'
                } />
                <StatBox
                  label="Bubble Score"
                  value={collection.bubbleScore ?? '—'}
                  accent={collection.bubbleScore != null ? 'text-[#f5a623]' : undefined}
                />
              </div>

              {/* CTA */}
              <Button
                className="w-full bg-[#16ff9d] hover:bg-[#12e08a] text-[#071d43] font-bold h-11 rounded-xl text-sm gap-2"
                onClick={() => window.open(openSeaUrl, '_blank', 'noopener')}
              >
                View on OpenSea
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
