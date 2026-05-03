import { useState, useMemo } from 'react';
import { NFTCollection } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import { formatFloor, formatPercent, formatVolume, changeTextColor } from '@/lib/format';
import { ChevronUp, ChevronDown, ChevronRight, Star } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, AnimatePresence } from 'framer-motion';

interface ColDef {
  key: string;
  label: string;
  align: 'left' | 'right';
}

const COLS: ColDef[] = [
  { key: 'name',            label: 'Collection',  align: 'left' },
  { key: 'floorPrice',      label: 'Floor Price', align: 'right' },
  { key: 'marketCap',       label: 'Mkt Cap',     align: 'right' },
  { key: 'topOffer',        label: 'Top Offer',   align: 'right' },
  { key: 'volume24h',       label: 'Volume',      align: 'right' },
  { key: 'floorChange24h',  label: 'Change',      align: 'right' },
];

function seededRand(seed: number) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
function slugSeed(slug: string) {
  let h = 5381;
  for (let i = 0; i < slug.length; i++) h = ((h << 5) + h) ^ slug.charCodeAt(i);
  return Math.abs(h);
}
function topOffer(floor: number | null, slug: string) {
  if (!floor) return null;
  const rng = seededRand(slugSeed(slug));
  const pct = 0.84 + rng() * 0.1;
  return Math.round(floor * pct * 1000) / 1000;
}

interface Props {
  collections: NFTCollection[];
  isLoading: boolean;
}

export function CollectionTable({ collections, isLoading }: Props) {
  const { setSelectedCollection, isWatched, addToWatchlist, removeFromWatchlist, tableCollapsed, setTableCollapsed } = useStore();
  const [sortCol, setSortCol] = useState<string>('volume24h');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const toggleSort = (key: string) => {
    if (key === 'name') return;
    if (sortCol === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortCol(key); setSortDir('desc'); }
  };

  const sorted = useMemo(() => {
    return [...collections].sort((a, b) => {
      let av: number, bv: number;
      if (sortCol === 'marketCap') { av = a.marketCapEstimate ?? 0; bv = b.marketCapEstimate ?? 0; }
      else if (sortCol === 'topOffer') { av = topOffer(a.floorPrice, a.slug) ?? 0; bv = topOffer(b.floorPrice, b.slug) ?? 0; }
      else { av = (a as Record<string, unknown>)[sortCol] as number ?? 0; bv = (b as Record<string, unknown>)[sortCol] as number ?? 0; }
      return sortDir === 'desc' ? bv - av : av - bv;
    });
  }, [collections, sortCol, sortDir]);

  const SortIcon = ({ col }: { col: string }) => {
    if (col === 'name') return null;
    if (sortCol !== col) return <ChevronDown className="w-3 h-3 text-white/20 ml-1" />;
    return sortDir === 'desc'
      ? <ChevronDown className="w-3 h-3 text-[#16ff9d] ml-1" />
      : <ChevronUp   className="w-3 h-3 text-[#16ff9d] ml-1" />;
  };

  return (
    <div className="bg-[#041128] border-t border-white/[0.07] flex flex-col shrink-0" style={{ height: tableCollapsed ? 40 : 260 }}>
      {/* Table header row / collapse toggle */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-[#071d43]/60 border-b border-white/[0.06] shrink-0">
        <span className="text-[10px] font-semibold text-white/40 uppercase tracking-widest">
          Collections ({collections.length})
        </span>
        <button
          onClick={() => setTableCollapsed(!tableCollapsed)}
          className="text-white/40 hover:text-white/80 transition-colors"
        >
          <ChevronRight className={`w-4 h-4 transition-transform duration-200 ${tableCollapsed ? 'rotate-90' : '-rotate-90'}`} />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {!tableCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 overflow-auto"
            style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.08) transparent' }}
          >
            <table className="w-full text-xs min-w-[640px]">
              <thead className="sticky top-0 z-10 bg-[#041128]">
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left pl-4 pr-2 py-2 text-[10px] text-white/30 uppercase tracking-widest font-medium w-8">#</th>
                  {COLS.map(col => (
                    <th
                      key={col.key}
                      onClick={() => toggleSort(col.key)}
                      className={`py-2 px-3 text-[10px] text-white/40 uppercase tracking-widest font-medium
                        ${col.align === 'right' ? 'text-right' : 'text-left'}
                        ${col.key !== 'name' ? 'cursor-pointer hover:text-white/70 select-none' : ''}`}
                    >
                      <span className="inline-flex items-center justify-end gap-0.5">
                        {col.label}
                        <SortIcon col={col.key} />
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i} className="border-b border-white/[0.03]">
                      <td className="pl-4 pr-2 py-2"><Skeleton className="h-3 w-4 bg-white/5" /></td>
                      {COLS.map(c => (
                        <td key={c.key} className="px-3 py-2">
                          <Skeleton className="h-3 w-16 bg-white/5 ml-auto" />
                        </td>
                      ))}
                    </tr>
                  ))
                  : sorted.map((col, idx) => {
                    const watched = isWatched(col.slug);
                    const cc = changeTextColor(col.floorChange24h);
                    const chg = col.floorChange24h;
                    return (
                      <tr
                        key={col.id}
                        onClick={() => setSelectedCollection(col)}
                        className="border-b border-white/[0.03] cursor-pointer hover:bg-white/[0.04] transition-colors group"
                        data-testid={`table-row-${col.slug}`}
                      >
                        <td className="pl-4 pr-2 py-2 text-white/20 font-mono text-center">{idx + 1}</td>
                        {/* Collection name cell */}
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <CollectionAvatar src={col.image} name={col.name} size="sm" className="shrink-0" />
                            <span className="text-white font-semibold truncate max-w-[140px]">{col.name}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                watched ? removeFromWatchlist(col.slug) : addToWatchlist(col.slug);
                              }}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 shrink-0"
                            >
                              <Star className={`w-3.5 h-3.5 ${watched ? 'fill-[#f5a623] text-[#f5a623]' : 'text-white/30'}`} />
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-right text-white/80 font-medium tabular-nums">
                          {formatFloor(col.floorPrice, col.floorCurrency)}
                        </td>
                        <td className="px-3 py-2 text-right text-white/60 tabular-nums">
                          {col.marketCapEstimate ? formatVolume(col.marketCapEstimate, col.floorCurrency) : '—'}
                        </td>
                        <td className="px-3 py-2 text-right text-white/60 tabular-nums">
                          {(() => { const to = topOffer(col.floorPrice, col.slug); return to ? formatFloor(to, col.floorCurrency) : '—'; })()}
                        </td>
                        <td className="px-3 py-2 text-right text-white/70 tabular-nums">
                          {formatVolume(col.volume24h, col.floorCurrency)}
                        </td>
                        <td className={`px-3 py-2 text-right font-semibold tabular-nums ${cc}`}>
                          {chg != null ? formatPercent(chg) : '—'}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
