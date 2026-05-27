import { useState, useMemo } from 'react';
import type { TokenAsset } from '@/lib/token-types';
import { CollectionAvatar } from './CollectionAvatar';
import { formatUsd, formatUsdCompact, formatPercent, changeTextColor } from '@/lib/format';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface Props {
  tokens: TokenAsset[];
  isLoading: boolean;
}

type SortCol = 'name' | 'priceUsd' | 'marketCapUsd' | 'fdvUsd' | 'liquidityUsd' | 'change24hPercent';

const COLS: Array<{ key: SortCol; label: string; align: 'left' | 'right' }> = [
  { key: 'name',             label: 'Collection Name', align: 'left'  },
  { key: 'priceUsd',         label: 'Price',           align: 'right' },
  { key: 'marketCapUsd',     label: 'Mkt Cap',         align: 'right' },
  { key: 'fdvUsd',           label: 'FDV',             align: 'right' },
  { key: 'liquidityUsd',     label: 'Liquidity',       align: 'right' },
  { key: 'change24hPercent', label: 'Change',          align: 'right' },
];

export function TokenTable({ tokens, isLoading }: Props) {
  const [sortCol, setSortCol] = useState<SortCol>('marketCapUsd');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const toggleSort = (key: SortCol) => {
    if (key === 'name') return;
    if (sortCol === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortCol(key); setSortDir('desc'); }
  };

  const sorted = useMemo(() => {
    const num = (n: number | null): number => (n == null ? -Infinity : n);
    return [...tokens].sort((a, b) => {
      const av = num(a[sortCol] as number | null);
      const bv = num(b[sortCol] as number | null);
      return sortDir === 'desc' ? bv - av : av - bv;
    });
  }, [tokens, sortCol, sortDir]);

  const SortIcon = ({ col }: { col: SortCol }) => {
    if (col === 'name') return null;
    if (sortCol !== col) return <ChevronDown className="w-3 h-3 text-white/20 ml-1" />;
    return sortDir === 'desc'
      ? <ChevronDown className="w-3 h-3 text-[#16ff9d] ml-1" />
      : <ChevronUp className="w-3 h-3 text-[#16ff9d] ml-1" />;
  };

  return (
    <section className="bg-[#041128] border-t border-white/[0.06]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-6 pb-4">
        <h2 className="text-center text-white text-[18px] sm:text-[20px] font-semibold mb-4 tracking-tight">
          Trending Tokens
        </h2>

        <div className="overflow-x-auto rounded-xl border border-white/[0.05] bg-[#06173a]/40">
          <table className="w-full text-sm min-w-[720px]">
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
                          ? <div className="flex items-center gap-3"><Skeleton className="w-9 h-9 rounded-full bg-white/5" /><Skeleton className="h-3.5 w-24 bg-white/5" /></div>
                          : <Skeleton className="h-3 w-16 bg-white/5 ml-auto" />}
                      </td>
                    ))}
                  </tr>
                ))
                : sorted.length === 0
                ? (
                  <tr><td colSpan={COLS.length} className="py-10 text-center text-white/30 text-sm">No tokens to display.</td></tr>
                )
                : sorted.map((t) => {
                  const cc = changeTextColor(t.change24hPercent);
                  return (
                    <tr key={t.id} className="border-b border-white/[0.03] hover:bg-white/[0.03] transition-colors" data-testid={`token-row-${t.id}`}>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <CollectionAvatar src={t.image} name={t.symbol} size="sm" className="shrink-0" />
                          <span className="text-white font-semibold text-[14px] truncate max-w-[180px]">${t.symbol}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right text-white/85 font-medium tabular-nums text-[13px]">{formatUsd(t.priceUsd)}</td>
                      <td className="px-4 py-3.5 text-right text-white/75 tabular-nums text-[13px]">{formatUsdCompact(t.marketCapUsd)}</td>
                      <td className="px-4 py-3.5 text-right text-white/75 tabular-nums text-[13px]">{formatUsdCompact(t.fdvUsd)}</td>
                      <td className="px-4 py-3.5 text-right text-white/75 tabular-nums text-[13px]">{formatUsdCompact(t.liquidityUsd)}</td>
                      <td className={`px-4 py-3.5 text-right font-semibold tabular-nums text-[13px] ${cc}`}>
                        {t.change24hPercent != null ? formatPercent(t.change24hPercent) : '—'}
                      </td>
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
