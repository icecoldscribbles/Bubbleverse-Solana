import { useState } from 'react';
import { NFTCollection, DataSource } from '@/lib/types';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  source: DataSource | string;
  rawCount: number;
  collections: NFTCollection[];
}

const SOURCE_COLORS: Record<string, string> = {
  tensor:      '#16ff9d',
  coingecko:   '#f5a623',
  magiceden:   '#9d4edd',
  orbis:       '#4eddff',
  mock:        '#f645de',
  unavailable: '#ff4444',
};

export function MarketDebugPanel({ source, rawCount, collections }: Props) {
  const [open, setOpen] = useState(false);

  const color = SOURCE_COLORS[source] ?? '#ffffff';
  const first10 = collections.slice(0, 10);

  return (
    <div
      className="fixed bottom-4 right-4 z-[9999] w-[420px] max-h-[80vh] rounded-xl border shadow-2xl overflow-hidden"
      style={{
        background: 'rgba(4,17,40,0.97)',
        borderColor: `${color}30`,
        boxShadow: `0 0 24px ${color}20`,
        fontFamily: 'monospace',
        fontSize: 11,
      }}
    >
      {/* Header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-3 py-2 hover:bg-white/5 transition-colors"
        style={{ borderBottom: open ? `1px solid ${color}20` : 'none' }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: color }} />
          <span className="font-bold uppercase tracking-widest" style={{ color, fontSize: 10 }}>
            Market Debug
          </span>
          <span className="text-white/40 text-[10px]">
            {source} · {rawCount} raw · {collections.length} mapped
          </span>
        </div>
        {open
          ? <ChevronDown className="w-3 h-3 text-white/40" />
          : <ChevronUp   className="w-3 h-3 text-white/40" />}
      </button>

      {open && (
        <div className="overflow-y-auto max-h-[70vh]" style={{ scrollbarWidth: 'thin', scrollbarColor: `${color}20 transparent` }}>
          {/* Source badges */}
          <div className="px-3 py-2 flex flex-wrap gap-1.5 border-b border-white/[0.06]">
            {(['tensor','coingecko','magiceden','orbis','mock','unavailable'] as const).map(s => (
              <span
                key={s}
                className="px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                style={{
                  background: s === source ? `${SOURCE_COLORS[s]}20` : 'rgba(255,255,255,0.04)',
                  color:      s === source ? SOURCE_COLORS[s] : 'rgba(255,255,255,0.2)',
                  border:     `1px solid ${s === source ? SOURCE_COLORS[s] + '50' : 'rgba(255,255,255,0.06)'}`,
                }}
              >
                {s}
              </span>
            ))}
          </div>

          {/* Collection rows */}
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['#','Name','Floor','Chg 24h','Vol 24h','Image','ID / Addr'].map(h => (
                  <th key={h} className="px-2 py-1.5 text-left text-[9px] uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.3)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {first10.map((c, i) => {
                const hasFloor  = c.floorPrice != null;
                const hasChange = c.floorChange24h != null;
                const hasVol    = c.volume24h != null;
                const hasImage  = !!c.image;
                const chgColor  = !hasChange ? 'rgba(255,255,255,0.3)'
                  : c.floorChange24h! > 0 ? '#16ff9d'
                  : c.floorChange24h! < 0 ? '#f645de'
                  : 'rgba(255,255,255,0.4)';

                return (
                  <tr
                    key={c.id}
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
                    className="hover:bg-white/[0.02]"
                  >
                    <td className="px-2 py-1.5 text-[10px]" style={{ color: 'rgba(255,255,255,0.25)' }}>{i + 1}</td>
                    <td className="px-2 py-1.5 text-[10px] text-white/80 font-semibold max-w-[90px] truncate" title={c.name}>
                      {c.name.length > 14 ? c.name.slice(0, 13) + '…' : c.name}
                    </td>
                    <td className="px-2 py-1.5 text-[10px]" style={{ color: hasFloor ? '#fff' : 'rgba(255,255,255,0.2)' }}>
                      {hasFloor ? `${c.floorPrice} SOL` : '—'}
                    </td>
                    <td className="px-2 py-1.5 text-[10px] font-bold" style={{ color: chgColor }}>
                      {hasChange
                        ? `${c.floorChange24h! > 0 ? '+' : ''}${c.floorChange24h!.toFixed(2)}%`
                        : '—'}
                    </td>
                    <td className="px-2 py-1.5 text-[10px]" style={{ color: hasVol ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.2)' }}>
                      {hasVol
                        ? c.volume24h! >= 1000
                          ? `${(c.volume24h! / 1000).toFixed(1)}K`
                          : c.volume24h!.toFixed(1)
                        : '—'}
                    </td>
                    <td className="px-2 py-1.5">
                      {hasImage
                        ? <img src={c.image!} alt="" className="w-5 h-5 rounded-full object-cover" onError={e => { (e.target as HTMLImageElement).style.opacity = '0.2'; }} />
                        : <div className="w-5 h-5 rounded-full bg-white/10" />}
                    </td>
                    <td className="px-2 py-1.5 text-[9px] max-w-[80px] truncate" style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace' }} title={c.collectionAddress ?? c.slug}>
                      {(c.collectionAddress ?? c.slug).slice(0, 12)}…
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {collections.length === 0 && (
            <div className="px-3 py-4 text-center" style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11 }}>
              No collections — provider returned empty or unavailable
            </div>
          )}
        </div>
      )}
    </div>
  );
}
