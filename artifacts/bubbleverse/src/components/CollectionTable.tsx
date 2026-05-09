import { useState, useMemo } from 'react';
import { NFTCollection } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import {
  formatFloor, formatPercent, formatVolume, changeTextColor,
  getChangeForTimeframe, getVolumeForTimeframe, timeframeLabel,
} from '@/lib/format';
import { ChevronUp, ChevronDown, ChevronRight, Star } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  collections: NFTCollection[];
  isLoading: boolean;
  /** Fill all available flex space — list-only viewport mode */
  fullHeight?: boolean;
  /** Below-fold page-scroll mode — auto height, page scrolls, collapse still works */
  freeFlow?: boolean;
}

export function CollectionTable({ collections, isLoading, fullHeight = false, freeFlow = false }: Props) {
  const {
    timeframe,
    appMode,
    setSelectedCollection, isWatched, addToWatchlist, removeFromWatchlist,
    tableCollapsed, setTableCollapsed,
  } = useStore();

  const isPortfolio = appMode === 'portfolio';

  const [sortCol, setSortCol] = useState<string>(isPortfolio ? 'ownedNftCount' : 'volume24h');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const toggleSort = (key: string) => {
    if (key === 'name') return;
    if (sortCol === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortCol(key); setSortDir('desc'); }
  };

  const sorted = useMemo(() => {
    return [...collections].sort((a, b) => {
      let av: number, bv: number;
      if (sortCol === 'marketCap' || sortCol === 'estValue') {
        av = a.marketCapEstimate ?? 0; bv = b.marketCapEstimate ?? 0;
      } else if (sortCol === 'topOffer') {
        av = a.topOffer ?? 0; bv = b.topOffer ?? 0;
      } else if (sortCol === 'change') {
        av = getChangeForTimeframe(a, timeframe) ?? 0;
        bv = getChangeForTimeframe(b, timeframe) ?? 0;
      } else if (sortCol === 'volume') {
        av = getVolumeForTimeframe(a, timeframe) ?? 0;
        bv = getVolumeForTimeframe(b, timeframe) ?? 0;
      } else if (sortCol === 'ownedNftCount') {
        av = a.ownedNftCount ?? 0; bv = b.ownedNftCount ?? 0;
      } else {
        av = (a as unknown as Record<string, number>)[sortCol] ?? 0;
        bv = (b as unknown as Record<string, number>)[sortCol] ?? 0;
      }
      return sortDir === 'desc' ? bv - av : av - bv;
    });
  }, [collections, sortCol, sortDir, timeframe]);

  const SortIcon = ({ col }: { col: string }) => {
    if (col === 'name') return null;
    if (sortCol !== col) return <ChevronDown className="w-3 h-3 text-white/20 ml-1" />;
    return sortDir === 'desc'
      ? <ChevronDown className="w-3 h-3 text-[#16ff9d] ml-1" />
      : <ChevronUp   className="w-3 h-3 text-[#16ff9d] ml-1" />;
  };

  const tf = timeframeLabel(timeframe);

  const MARKET_COLS = [
    { key: 'name',       label: 'Collection',  align: 'left'  as const },
    { key: 'floorPrice', label: 'Floor Price', align: 'right' as const },
    { key: 'marketCap',  label: 'Mkt Cap',     align: 'right' as const },
    { key: 'topOffer',   label: 'Top Offer',   align: 'right' as const },
    { key: 'volume',     label: `Vol ${tf}`,   align: 'right' as const },
    { key: 'change',     label: `Chg ${tf}`,   align: 'right' as const },
  ];

  const PORTFOLIO_COLS = [
    { key: 'name',          label: 'Collection',  align: 'left'  as const },
    { key: 'ownedNftCount', label: 'Owned',       align: 'right' as const },
    { key: 'floorPrice',    label: 'Floor Price', align: 'right' as const },
    { key: 'estValue',      label: 'Est. Value',  align: 'right' as const },
    { key: 'change',        label: `Chg ${tf}`,   align: 'right' as const },
  ];

  const COLS = isPortfolio ? PORTFOLIO_COLS : MARKET_COLS;

  // fullHeight  — flex-1 fill, internal scroll   (list-only viewport mode)
  // freeFlow    — auto height, no internal scroll  (below-fold bubble mode, page scrolls)
  // default     — fixed 260px, internal scroll     (viewport-locked bubble mode)
  const containerStyle: React.CSSProperties = fullHeight
    ? {}
    : freeFlow
      ? (tableCollapsed ? { height: 40 } : {})
      : { height: tableCollapsed ? 40 : 260 };

  const containerClass = fullHeight
    ? "bg-[#041128] border-t border-white/[0.07] flex flex-col flex-1 min-h-0"
    : "bg-[#041128] border-t border-white/[0.07] flex flex-col shrink-0";

  const showCollapse = !fullHeight;
  const innerClass   = (fullHeight || !freeFlow) ? "flex-1 overflow-auto" : "";

  return (
    <div className={containerClass} style={containerStyle}>
      <div className="flex items-center justify-between px-4 py-1.5 bg-[#071d43]/60 border-b border-white/[0.06] shrink-0">
        <span className="text-[10px] font-semibold text-white/40 uppercase tracking-widest">
          {isPortfolio ? 'Portfolio' : 'Collections'} ({collections.length})
        </span>
        {showCollapse && (
          <button
            onClick={() => setTableCollapsed(!tableCollapsed)}
            className="text-white/40 hover:text-white/80 transition-colors"
          >
            <ChevronRight className={`w-4 h-4 transition-transform duration-200 ${tableCollapsed ? 'rotate-90' : '-rotate-90'}`} />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {(fullHeight || freeFlow || !tableCollapsed) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={innerClass}
            style={(!freeFlow) ? { scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.08) transparent' } : undefined}
          >
            <table className="w-full text-xs min-w-[580px]">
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
                    const chg = getChangeForTimeframe(col, timeframe);
                    const vol = getVolumeForTimeframe(col, timeframe);
                    const cc  = changeTextColor(chg);
                    const estVal = col.marketCapEstimate;
                    return (
                      <tr
                        key={col.id}
                        onClick={() => setSelectedCollection(col)}
                        className="border-b border-white/[0.03] cursor-pointer hover:bg-white/[0.04] transition-colors group"
                        data-testid={`table-row-${col.slug}`}
                      >
                        <td className="pl-4 pr-2 py-2 text-white/20 font-mono text-center">{idx + 1}</td>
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

                        {isPortfolio ? (
                          <>
                            {/* Owned count */}
                            <td className="px-3 py-2 text-right text-white font-bold tabular-nums">
                              {col.ownedNftCount ?? '—'}
                            </td>
                            {/* Floor price */}
                            <td className="px-3 py-2 text-right text-white/80 font-medium tabular-nums">
                              {formatFloor(col.floorPrice, col.floorCurrency)}
                            </td>
                            {/* Est. Value = owned × floor */}
                            <td className="px-3 py-2 text-right text-white/70 tabular-nums">
                              {col.ownedNftCount && col.floorPrice
                                ? formatVolume(col.ownedNftCount * col.floorPrice, col.floorCurrency)
                                : '—'}
                            </td>
                            {/* Change */}
                            <td className={`px-3 py-2 text-right font-semibold tabular-nums ${cc}`}>
                              {chg != null ? formatPercent(chg) : '—'}
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="px-3 py-2 text-right text-white/80 font-medium tabular-nums">
                              {formatFloor(col.floorPrice, col.floorCurrency)}
                            </td>
                            <td className="px-3 py-2 text-right text-white/60 tabular-nums">
                              {col.marketCapEstimate ? formatVolume(col.marketCapEstimate, col.floorCurrency) : '—'}
                            </td>
                            <td className="px-3 py-2 text-right text-white/60 tabular-nums">
                              {col.topOffer ? formatFloor(col.topOffer, col.floorCurrency) : '—'}
                            </td>
                            <td className="px-3 py-2 text-right text-white/70 tabular-nums">
                              {formatVolume(vol, col.floorCurrency)}
                            </td>
                            <td className={`px-3 py-2 text-right font-semibold tabular-nums ${cc}`}>
                              {chg != null ? formatPercent(chg) : '—'}
                            </td>
                          </>
                        )}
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
