import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { PortfolioCollection } from '@/lib/types';
import { CollectionAvatar } from '@/components/CollectionAvatar';
import { formatPercent, changeTextColor, abbreviateAddress } from '@/lib/format';
import { RefreshCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface Props {
  collections: PortfolioCollection[];
  walletAddress: string;
  isLoading: boolean;
  onRefresh: () => void;
}

interface StatCellProps {
  label: string;
  value: string;
  colorClass?: string;
  image?: string | null;
  sub?: string;
  subColor?: string;
}

function StatCell({ label, value, colorClass = 'text-white', image, sub, subColor }: StatCellProps) {
  return (
    <div className="px-4 py-3.5 flex flex-col gap-0.5 min-w-0">
      <span className="text-[10px] text-white/35 uppercase tracking-widest font-medium">{label}</span>
      <div className="flex items-center gap-2 min-w-0">
        {image !== undefined && (
          <CollectionAvatar src={image} name={value} size="sm" className="shrink-0 !w-5 !h-5 rounded-md" />
        )}
        <span className={`text-sm font-semibold truncate leading-tight ${colorClass}`}>{value}</span>
      </div>
      {sub && <span className={`text-xs font-medium ${subColor ?? 'text-white/40'}`}>{sub}</span>}
    </div>
  );
}

export function WalletCollectionSummary({ collections, walletAddress, isLoading, onRefresh }: Props) {
  const stats = useMemo(() => {
    const totalNFTs = collections.reduce((s, c) => s + c.ownedCount, 0);
    const totalValue = collections.reduce((s, c) => s + c.ownedCount * (c.floorPriceSol ?? 0), 0);

    const withChange = collections.filter(c => c.floorChange24hPercent != null && c.floorPriceSol != null);
    let weightedChange: number | null = null;
    if (withChange.length > 0) {
      const weightedSum = withChange.reduce(
        (s, c) => s + (c.floorChange24hPercent! * c.ownedCount * (c.floorPriceSol ?? 0)),
        0
      );
      const weightedTot = withChange.reduce((s, c) => s + c.ownedCount * (c.floorPriceSol ?? 0), 0);
      weightedChange = weightedTot > 0 ? weightedSum / weightedTot : null;
    }

    const sorted = [...collections].sort(
      (a, b) => (b.floorChange24hPercent ?? -Infinity) - (a.floorChange24hPercent ?? -Infinity)
    );
    const topGainer = sorted.find(c => (c.floorChange24hPercent ?? 0) > 0) ?? null;
    const topLoser = [...sorted].reverse().find(c => (c.floorChange24hPercent ?? 0) < 0) ?? null;

    const gainersCount = collections.filter(c => (c.floorChange24hPercent ?? 0) > 0).length;
    const losersCount  = collections.filter(c => (c.floorChange24hPercent ?? 0) < 0).length;

    return { totalNFTs, totalValue, weightedChange, topGainer, topLoser, gainersCount, losersCount };
  }, [collections]);

  const hasData = collections.length > 0;

  const donutData = hasData
    ? [
        { name: 'Gainers', value: Math.max(stats.gainersCount, 0.01) },
        { name: 'Losers',  value: Math.max(stats.losersCount,  0.01) },
      ]
    : [{ name: 'Empty', value: 1 }];

  return (
    <div className="bg-[#041128] border-t border-white/[0.07]">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.04] bg-[#071d43]/40">
        <span className="text-[11px] font-bold text-white/60 uppercase tracking-widest">
          Collection Summary
        </span>
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-mono text-[#16ff9d]/80 bg-[#16ff9d]/10 border border-[#16ff9d]/20 px-2 py-0.5 rounded-full">
            {abbreviateAddress(walletAddress)}
          </span>
          <button
            onClick={onRefresh}
            className="flex items-center gap-1 text-[10px] text-white/30 hover:text-white/60 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            Refresh
          </button>
        </div>
      </div>

      {/* ── Stats + Donut ───────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-white/[0.04] border-b border-white/[0.04]">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-[#041128] px-4 py-3.5 flex flex-col gap-1.5">
              <Skeleton className="h-2.5 w-16 bg-white/5" />
              <Skeleton className="h-4 w-24 bg-white/5" />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col md:flex-row border-b border-white/[0.04]">

          {/* Stats grid */}
          <div className="flex-1 grid grid-cols-2 divide-white/[0.05]"
               style={{ borderRight: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
              <StatCell
                label="Total Value"
                value={stats.totalValue > 0 ? `${stats.totalValue.toFixed(2)} SOL` : '—'}
              />
            </div>
            <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <StatCell
                label="Change"
                value={stats.weightedChange != null ? formatPercent(stats.weightedChange) : '—'}
                colorClass={changeTextColor(stats.weightedChange)}
              />
            </div>
            <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
              <StatCell
                label="Top Gainer"
                value={stats.topGainer ? stats.topGainer.collectionName : '—'}
                image={stats.topGainer?.image}
                sub={stats.topGainer ? formatPercent(stats.topGainer.floorChange24hPercent) : undefined}
                subColor="text-[#16ff9d]"
              />
            </div>
            <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <StatCell
                label="Top Loser"
                value={stats.topLoser ? stats.topLoser.collectionName : '—'}
                image={stats.topLoser?.image}
                sub={stats.topLoser ? formatPercent(stats.topLoser.floorChange24hPercent) : undefined}
                subColor="text-[#f645de]"
              />
            </div>
            <div style={{ borderRight: '1px solid rgba(255,255,255,0.05)' }}>
              <StatCell label="Collection Size" value={hasData ? String(collections.length) : '—'} />
            </div>
            <div>
              <StatCell label="Total NFTs" value={hasData ? String(stats.totalNFTs) : '—'} />
            </div>
          </div>

          {/* Donut chart */}
          <div className="w-full md:w-52 flex items-center justify-center py-5 shrink-0">
            <div className="relative w-32 h-32">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius="52%"
                    outerRadius="70%"
                    dataKey="value"
                    strokeWidth={0}
                    startAngle={90}
                    endAngle={-270}
                  >
                    {hasData
                      ? donutData.map((_, i) => (
                          <Cell key={i} fill={i === 0 ? '#16ff9d' : '#f645de'} opacity={i === 0 ? 1 : 0.85} />
                        ))
                      : <Cell fill="rgba(255,255,255,0.07)" />
                    }
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              {/* Center overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                {hasData ? (
                  <>
                    <span className="text-sm font-black text-white leading-none">{stats.totalNFTs}</span>
                    <span className="text-[10px] text-white/40 mt-0.5">NFTs</span>
                    {stats.gainersCount > 0 && (
                      <span className="text-[10px] text-[#16ff9d] font-semibold mt-1">
                        +{stats.gainersCount} ↑
                      </span>
                    )}
                    {stats.losersCount > 0 && (
                      <span className="text-[10px] text-[#f645de] font-semibold">
                        {stats.losersCount} ↓
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <span className="text-xs text-white/20">—</span>
                    <span className="text-[10px] text-white/15 mt-0.5">no data</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
