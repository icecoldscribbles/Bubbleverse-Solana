import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import { NftDetailPopup } from './NftDetailPopup';
import { BadgeCheck, Star, X, ExternalLink, TrendingUp, TrendingDown, Minus, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { formatFloor, formatPercent, formatVolume, formatNumber, changeTextColor } from '@/lib/format';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { useMemo, useState } from 'react';
import { WalletNft } from '@/lib/types';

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

const StatBox = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex flex-col items-center justify-center bg-[#0a1c3e] rounded-lg p-3 gap-1 border border-white/[0.06]">
    <div className="text-[10px] text-white/40 uppercase tracking-widest font-medium text-center">{label}</div>
    <div className="text-sm font-bold text-white text-center leading-tight">{value}</div>
  </div>
);

function NftGrid({ nfts, onNftClick }: { nfts: WalletNft[]; onNftClick: (n: WalletNft) => void }) {
  return (
    <div className="px-5 pb-4">
      <div className="flex items-center gap-2 mb-3">
        <Package className="w-3.5 h-3.5 text-white/40" />
        <span className="text-[11px] font-semibold text-white/40 uppercase tracking-widest">
          Your NFTs ({nfts.length})
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 max-h-[200px] overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.08) transparent' }}>
        {nfts.map((nft) => (
          <button
            key={nft.mint}
            onClick={() => onNftClick(nft)}
            className="group relative rounded-lg overflow-hidden border border-white/[0.08] hover:border-[#16ff9d]/40 transition-all bg-[#0a1c3e] aspect-square"
            title={nft.name}
          >
            {nft.image ? (
              <img
                src={nft.image}
                alt={nft.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#16ff9d]/10 to-[#f645de]/10">
                <span className="text-white/20 text-xs font-bold">{nft.name.slice(0, 2)}</span>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <p className="text-[9px] text-white truncate text-center font-medium">{nft.name}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function CollectionDrawer() {
  const {
    selectedCollection: collection,
    setSelectedCollection,
    isWatched, addToWatchlist, removeFromWatchlist,
    appMode,
    portfolioCollections,
  } = useStore();

  const [selectedNft, setSelectedNft] = useState<WalletNft | null>(null);

  const sparkData = useMemo(() => {
    if (!collection) return [];
    return generateSparkline(collection.floorChange24h, collection.volume24h, slugSeed(collection.slug));
  }, [collection]);

  // Find matching portfolio collection for NFT grid
  const portfolioEntry = useMemo(() => {
    if (!collection || appMode !== 'portfolio') return null;
    return portfolioCollections.find(
      (pc) =>
        (pc.collectionAddress && pc.collectionAddress === collection.id) ||
        pc.collectionName.toLowerCase() === collection.name.toLowerCase()
    ) ?? null;
  }, [collection, appMode, portfolioCollections]);

  if (!collection) return null;

  const watched    = isWatched(collection.slug);
  const changeIsNull = collection.floorChange24h == null;
  const changeVal  = collection.floorChange24h ?? 0;
  const colorClass = changeTextColor(collection.floorChange24h);
  const ChangeIcon = changeIsNull ? Minus : changeVal > 0 ? TrendingUp : changeVal < 0 ? TrendingDown : Minus;
  const isPositive = changeVal >= 0;
  const meUrl      = collection.marketplaces?.magicEden ?? collection.marketplaceUrl ?? `https://magiceden.io/marketplace/${collection.slug}`;
  const offer      = collection.topOffer ?? null;
  const chartColor = isPositive ? '#16ff9d' : '#f645de';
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
                {/* Gradient top bar */}
                <div className="h-[3px] w-full bg-gradient-to-r from-[#16ff9d] to-[#f645de] sticky top-0 z-10" />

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
                  {appMode === 'portfolio' && collection.ownedNftCount && (
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-white/50">
                      <Package className="w-3 h-3" />
                      <span>{collection.ownedNftCount} owned</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-sm font-bold text-white">
                      {formatFloor(collection.floorPrice, curr)}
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
                  <StatBox label="Supply"    value={collection.totalSupply?.toLocaleString() ?? 'N/A'} />
                  <StatBox label="Floor"     value={formatFloor(collection.floorPrice, curr)} />
                  <StatBox label="Vol 24h"   value={formatVolume(collection.volume24h, curr)} />
                  <StatBox label="Holders"   value={formatNumber(collection.holders)} />
                  <StatBox label="Top Offer" value={offer ? formatFloor(offer, curr) : 'N/A'} />
                  <StatBox label="Listed"    value={collection.listedCount?.toLocaleString() ?? 'N/A'} />
                </div>

                {/* Portfolio est value */}
                {appMode === 'portfolio' && collection.ownedNftCount && collection.floorPrice && (
                  <div className="px-5 pb-3">
                    <div className="flex items-center justify-between p-3 bg-[#0a1c3e] rounded-xl border border-white/[0.06]">
                      <span className="text-xs text-white/40 uppercase tracking-widest font-medium">Est. Portfolio Value</span>
                      <span className="text-sm font-bold text-[#16ff9d]">
                        {formatFloor(collection.ownedNftCount * collection.floorPrice, curr)}
                      </span>
                    </div>
                  </div>
                )}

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

                {/* NFT Grid — portfolio mode only */}
                {appMode === 'portfolio' && portfolioEntry && portfolioEntry.nfts.length > 0 && (
                  <NftGrid nfts={portfolioEntry.nfts} onNftClick={setSelectedNft} />
                )}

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

      {/* NFT Detail popup — z-index above the drawer */}
      <NftDetailPopup nft={selectedNft} onClose={() => setSelectedNft(null)} />
    </>
  );
}
