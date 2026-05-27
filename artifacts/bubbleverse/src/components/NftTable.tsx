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
    <section className="bg-[#041128]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-6 pb-4">
        <h2 className="text-center text-white text-[18px] sm:text-[20px] font-semibold mb-4 tracking-tight">
          Trending NFTs
        </h2>

        <div className="overflow-x-auto rounded-xl border border-white/[0.05] bg-[#06173a]/40">
          <table className="w-full text-sm min-w-[760px]">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {COLS.map(col => (
                  <th
                    key={col.key}
                    onClick={() => toggleSort(col.key)}
                    className={`py-3 px-4 text-[12px] text-white/55 font-medium ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    } ${col.key !== 'name' ? 'cursor-pointer hover:text-white/85 select-none' : ''}`}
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
                  <tr key={i} className="border-b border-white/[0.03]">
                    {COLS.map((c, ci) => (
                      <td key={c.key} className="px-4 py-3.5">
                        {ci === 0
                          ? <div className="flex items-center gap-3"><Skeleton className="w-9 h-9 rounded-full bg-white/5" /><Skeleton className="h-3.5 w-32 bg-white/5" /></div>
                          : <Skeleton className="h-3 w-16 bg-white/5 ml-auto" />}
                      </td>
                    ))}
                  </tr>
                ))
                : sorted.length === 0
                ? (
                  <tr><td colSpan={COLS.length} className="py-10 text-center text-white/30 text-sm">No collections to display.</td></tr>
                )
                : sorted.map((col) => {
                  const chg = getChangeForTimeframe(col, timeframe);
                  const vol = getVolumeForTimeframe(col, timeframe);
                  const cc = changeTextColor(chg);
                  return (
                    <tr key={col.id} onClick={() => setSelectedCollection(col)} className="border-b border-white/[0.03] cursor-pointer hover:bg-white/[0.03] transition-colors" data-testid={`nft-row-${col.slug}`}>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <CollectionAvatar src={col.image} name={col.name} size="sm" className="shrink-0" />
                          <span className="text-white font-semibold text-[14px] truncate max-w-[180px]">{col.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right text-white/85 font-medium tabular-nums text-[13px]">{formatFloor(col.floorPrice, col.floorCurrency)}</td>
                      <td className="px-4 py-3.5 text-right text-white/75 tabular-nums text-[13px]">{formatVolume(col.marketCapEstimate, col.floorCurrency)}</td>
                      <td className="px-4 py-3.5 text-right text-white/65 tabular-nums text-[13px]">{col.topOffer ? formatFloor(col.topOffer, col.floorCurrency) : '—'}</td>
                      <td className="px-4 py-3.5 text-right text-white/75 tabular-nums text-[13px]">{formatVolume(vol, col.floorCurrency)}</td>
                      <td className={`px-4 py-3.5 text-right font-semibold tabular-nums text-[13px] ${cc}`}>{chg != null ? formatPercent(chg) : '—'}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
