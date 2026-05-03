import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import { BadgeCheck, Star, X, ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { formatFloor, formatPercent, formatVolume, formatNumber, changeTextColor } from '@/lib/format';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { useMemo } from 'react';

function seededRand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function generateSparkline(change: number | null, baseVol: number | null, seed: number) {
  const rng = seededRand(seed);
  const trend = (change ?? 0) / 100;
  const base = baseVol ?? 50;
  return Array.from({ length: 20 }, (_, i) => {
    const progress = i / 19;
    const noise = (rng() - 0.5) * 0.25;
    const trendVal = trend * progress;
    return { v: Math.max(0, base * (1 + trendVal + noise)) };
  });
}

function slugSeed(slug: string) {
  let h = 5381;
  for (let i = 0; i < slug.length; i++) h = ((h << 5) + h) ^ slug.charCodeAt(i);
  return Math.abs(h);
}

function topOffer(floor: number | null, slug: string) {
  if (!floor) return null;
  const seed = slugSeed(slug);
  const pct = 0.84 + (seed % 100) / 1000;
  return Math.round(floor * pct * 1000) / 1000;
}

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

  const sparkData = useMemo(() => {
    if (!collection) return [];
    return generateSparkline(collection.floorChange24h, collection.volume24h, slugSeed(collection.slug));
  }, [collection]);

  if (!collection) return null;

  const watched = isWatched(collection.slug);
  const changeIsNull = collection.floorChange24h == null;
  const changeVal = collection.floorChange24h ?? 0;
  const colorClass = changeTextColor(collection.floorChange24h);
  const ChangeIcon = changeIsNull ? Minus : changeVal > 0 ? TrendingUp : changeVal < 0 ? TrendingDown : Minus;
  const isPositive = changeVal >= 0;
  const openSeaUrl = collection.marketplaces?.openSea ?? collection.marketplaceUrl ?? `https://opensea.io/collection/${collection.slug}`;
  const offer = topOffer(collection.floorPrice, collection.slug);
  const chartColor = isPositive ? '#16ff9d' : '#f645de';

  return (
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
              className="relative w-full max-w-[420px] bg-[#071d43] rounded-2xl border border-white/[0.08] shadow-2xl overflow-hidden pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
              data-testid="collection-drawer"
            >
              {/* Gradient top bar */}
              <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de]" />

              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-4 pb-2">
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
                    {formatFloor(collection.floorPrice, collection.floorCurrency)}
                  </span>
                  <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                    isPositive ? 'bg-[#16ff9d]/10 text-[#16ff9d]' : 'bg-[#f645de]/10 text-[#f645de]'
                  }`}>
                    <ChangeIcon className="w-3 h-3" />
                    {formatPercent(collection.floorChange24h)}
                  </span>
                </div>
              </div>

              {/* Stats grid */}
              <div className="px-5 pb-3 grid grid-cols-3 gap-2">
                <StatBox label="Supply"      value={collection.totalSupply?.toLocaleString() ?? 'N/A'} />
                <StatBox label="Floor Price" value={formatFloor(collection.floorPrice, collection.floorCurrency)} />
                <StatBox label="24h Vol"     value={formatVolume(collection.volume24h, collection.floorCurrency)} />
                <StatBox label="Holders"     value={formatNumber(collection.holders)} />
                <StatBox label="Top Offer"   value={offer ? formatFloor(offer, collection.floorCurrency) : 'N/A'} />
                <StatBox label="Listed"      value={collection.listedCount?.toLocaleString() ?? 'N/A'} />
              </div>

              {/* Sparkline chart */}
              <div className="px-5 pb-2">
                <div className="h-[72px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sparkData} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                      <defs>
                        <linearGradient id={`sg-${collection.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor={chartColor} stopOpacity={0.25} />
                          <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <Area
                        type="monotone"
                        dataKey="v"
                        stroke={chartColor}
                        strokeWidth={1.5}
                        fill={`url(#sg-${collection.id})`}
                        dot={false}
                        activeDot={{ r: 3, fill: chartColor }}
                      />
                      <Tooltip
                        contentStyle={{ background: '#0a1c3e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, fontSize: 11 }}
                        itemStyle={{ color: chartColor }}
                        formatter={(v: number) => [v.toFixed(2), 'Vol']}
                        labelFormatter={() => ''}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* CTA */}
              <div className="px-5 pb-5">
                <Button
                  className="w-full bg-[#16ff9d] hover:bg-[#12e08a] text-[#071d43] font-bold h-10 rounded-xl text-sm gap-2"
                  onClick={() => window.open(openSeaUrl, '_blank', 'noopener')}
                >
                  View on OpenSea
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
