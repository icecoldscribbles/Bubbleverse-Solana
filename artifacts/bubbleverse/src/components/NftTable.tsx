import { useState, useMemo } from 'react';
import { NFTCollection } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { CollectionAvatar } from './CollectionAvatar';
import {
  formatFloor, formatPercent, formatVolume, changeTextColor,
  getChangeForTimeframe, getVolumeForTimeframe,
} from '@/lib/format';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface Props {
  collections: NFTCollection[];
  isLoading: boolean;
}

const COLS = [
  { key: 'name',       label: 'Collection Name', align: 'left'  as const },
  { key: 'floorPrice', label: 'Floor Price',     align: 'right' as const },
  { key: 'marketCap',  label: 'Mkt Cap',         align: 'right' as const },
  { key: 'topOffer',   label: 'Top Offer',       align: 'right' as const },
  { key: 'volume',     label: 'Volume',          align: 'right' as const },
  { key: 'change',     label: 'Change',          align: 'right' as const },
];

export function NftTable({ collections, isLoading }: Props) {
  const { timeframe, setSelectedCollection } = useStore();
  const [sortCol, setSortCol] = useState<string>('volume');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const toggleSort = (key: string) => {
    if (key === 'name') return;
    if (sortCol === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortCol(key); setSortDir('desc'); }
  };

  const sorted = useMemo(() => {
    const num = (v: number | null | undefined): number => (v == null ? -Infinity : v);
    return [...collections].sort((a, b) => {
      let av = 0, bv = 0;
      switch (sortCol) {
        case 'floorPrice': av = num(a.floorPrice); bv = num(b.floorPrice); break;
        case 'marketCap':  av = num(a.marketCapEstimate); bv = num(b.marketCapEstimate); break;
        case 'topOffer':   av = num(a.topOffer);   bv = num(b.topOffer);   break;
        case 'volume':     av = num(getVolumeForTimeframe(a, timeframe)); bv = num(getVolumeForTimeframe(b, timeframe)); break;
        case 'change':     av = num(getChangeForTimeframe(a, timeframe)); bv = num(getChangeForTimeframe(b, timeframe)); break;
        default: break;
      }
      return sortDir === 'desc' ? bv - av : av - bv;
    });
  }, [collections, sortCol, sortDir, timeframe]);

  const SortIcon = ({ col }: { col: string }) => {
    if (col === 'name') return null;
    if (sortCol !== col) return <ChevronDown className="w-3 h-3 text-white/20 ml-1" />;
    return sortDir === 'desc'
      ? <ChevronDown className="w-3 h-3 text-[#16ff9d] ml-1" />
      : <ChevronUp className="w-3 h-3 text-[#16ff9d] ml-1" />;
  };

  return (
    <section className="px-3 sm:px-6 pb-6 pt-2">
      <div className="max-w-[1440px] mx-auto">
        <h2 className="text-white text-base font-bold mb-3 tracking-tight">Trending NFTs</h2>
        <div className="rounded-2xl border border-white/[0.06] overflow-hidden bg-white/[0.02]">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] min-w-[820px]">
              <thead>
                <tr className="text-white/45 text-[11px] uppercase tracking-wider border-b border-white/[0.06] bg-white/[0.02]">
                  <th className="text-left px-4 py-3 font-medium w-[44px]">#</th>
                  {COLS.map(col => (
                    <th
                      key={col.key}
                      onClick={() => toggleSort(col.key)}
                      className={`py-3 px-3 font-medium ${col.align === 'right' ? 'text-right' : 'text-left'} ${col.key !== 'name' ? 'cursor-pointer hover:text-white/85 select-none' : ''}`}
                    >
                      <span className={`inline-flex items-center gap-0.5 ${col.align === 'right' ? 'justify-end w-full' : ''}`}>
                        {col.label}
                        <SortIcon col={col.key} />
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="border-b border-white/[0.04]">
                      <td className="px-4 py-3.5"><Skeleton className="h-3 w-4 bg-white/5" /></td>
                      {COLS.map((c, ci) => (
                        <td key={c.key} className="px-3 py-3.5">
                          {ci === 0
                            ? <div className="flex items-center gap-2.5"><Skeleton className="w-8 h-8 rounded-full bg-white/5" /><Skeleton className="h-3.5 w-32 bg-white/5" /></div>
                            : <Skeleton className="h-3 w-16 bg-white/5 ml-auto" />}
                        </td>
                      ))}
                    </tr>
                  ))
                  : sorted.length === 0
                  ? (
                    <tr><td colSpan={COLS.length + 1} className="py-10 text-center text-white/30 text-sm">No collections to display.</td></tr>
                  )
                  : sorted.map((col, i) => {
                    const chg = getChangeForTimeframe(col, timeframe);
                    const vol = getVolumeForTimeframe(col, timeframe);
                    const cc = changeTextColor(chg);
                    return (
                      <tr key={col.id} onClick={() => setSelectedCollection(col)} className="border-b border-white/[0.04] last:border-0 cursor-pointer hover:bg-white/[0.02] transition-colors" data-testid={`nft-row-${col.slug}`}>
                        <td className="px-4 py-3 text-white/40 font-medium">{i + 1}</td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <CollectionAvatar src={col.image} name={col.name} size="sm" className="shrink-0" />
                            <div className="min-w-0">
                              <div className="text-white font-semibold truncate">{col.name}</div>
                              {col.symbol && <div className="text-white/40 text-[11px] font-mono uppercase truncate">{col.symbol}</div>}
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right text-white/85 font-medium tabular-nums">{formatFloor(col.floorPrice, col.floorCurrency)}</td>
                        <td className="px-3 py-3 text-right text-white/75 tabular-nums">{formatVolume(col.marketCapEstimate, col.floorCurrency)}</td>
                        <td className="px-3 py-3 text-right text-white/65 tabular-nums">{col.topOffer ? formatFloor(col.topOffer, col.floorCurrency) : '—'}</td>
                        <td className="px-3 py-3 text-right text-white/75 tabular-nums">{formatVolume(vol, col.floorCurrency)}</td>
                        <td className={`px-3 py-3 text-right font-semibold tabular-nums ${cc}`}>{chg != null ? formatPercent(chg) : '—'}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
          {sorted.length > 0 && (
            <div className="px-4 py-2 text-[11px] text-white/35 border-t border-white/[0.04] flex items-center justify-between">
              <span>{sorted.length} collections · Click any row for collection details</span>
              <span className="hidden sm:inline">Powered by Magic Eden</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
