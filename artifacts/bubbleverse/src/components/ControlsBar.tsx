import { useStore } from "@/store/useStore";
import { DataStatusBadge } from "./DataStatusBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Star, LayoutGrid, List, RefreshCw } from "lucide-react";

type DataSource = 'magiceden' | 'mock' | null;

interface ControlsBarProps {
  source: DataSource;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

const PILL = (active: boolean) =>
  `px-3 py-1 rounded-[6px] text-xs font-medium transition-all border select-none cursor-pointer ${
    active
      ? "bg-[#071d43] border-[#16ff9d]/60 text-white shadow-[0_0_8px_rgba(22,255,157,0.25)]"
      : "bg-transparent border-transparent text-white/50 hover:text-white/80"
  }`;

const MODE_PILL = (active: boolean) =>
  `px-3 py-1 rounded-[6px] text-xs font-semibold transition-all border select-none cursor-pointer ${
    active
      ? "bg-[#071d43] border-[#16ff9d]/60 text-[#16ff9d] shadow-[0_0_8px_rgba(22,255,157,0.2)]"
      : "bg-transparent border-transparent text-white/40 hover:text-white/70"
  }`;

const SORT_OPTIONS = [
  { value: "volume24h",   label: "Top Volume"  },
  { value: "gainers",     label: "Gainers"     },
  { value: "losers",      label: "Losers"      },
  { value: "floorPrice",  label: "Floor Price" },
  { value: "listedCount", label: "Listed"      },
] as const;

export function ControlsBar({ source, onRefresh, isRefreshing }: ControlsBarProps) {
  const {
    sortBy, setSortBy,
    sizeMetric, setSizeMetric,
    viewMode, setViewMode,
    watchlistOnly, setWatchlistOnly,
    appMode, setAppMode,
    walletAddress, setWalletModalOpen,
  } = useStore();

  const handlePortfolioClick = () => {
    if (!walletAddress) {
      setWalletModalOpen(true);
    } else {
      setAppMode('portfolio');
    }
  };

  return (
    <div
      className="flex items-center gap-2 px-3 py-2 bg-[#041128] border-b border-white/[0.06] overflow-x-auto shrink-0 min-h-[52px] [&::-webkit-scrollbar]:hidden"
      style={{ scrollbarWidth: "none" }}
    >
      {/* ── Market / Portfolio mode toggle ── */}
      <div className="flex items-center bg-[#071d43]/70 rounded-[8px] p-[3px] gap-[1px] border border-white/[0.06] shrink-0">
        <button
          onClick={() => { setAppMode('market'); setWatchlistOnly(false); }}
          className={MODE_PILL(appMode === 'market')}
          title="Market View — all Solana collections"
        >
          Market
        </button>
        <button
          onClick={handlePortfolioClick}
          className={MODE_PILL(appMode === 'portfolio')}
          title={walletAddress ? 'Portfolio View — your NFTs' : 'Connect wallet to view portfolio'}
        >
          Portfolio
          {!walletAddress && <span className="ml-1 text-[9px] text-white/20">🔒</span>}
        </button>
      </div>

      {/* ── Sort pills ── */}
      <div className="flex items-center bg-[#071d43]/70 rounded-[8px] p-[3px] gap-[1px] border border-white/[0.06] shrink-0">
        {SORT_OPTIONS.map(({ value, label }) => (
          <button key={value} onClick={() => setSortBy(value)} className={PILL(sortBy === value)}>
            {label}
          </button>
        ))}
      </div>

      {/* ── Spacer ── */}
      <div className="flex-1" />

      {/* ── Right cluster ── */}
      <div className="flex items-center gap-2 shrink-0">

        {/* Watchlist toggle */}
        <button
          onClick={() => { setWatchlistOnly(!watchlistOnly); if (!watchlistOnly) setAppMode('market'); }}
          title="Watchlist only"
          className={`h-8 w-8 flex items-center justify-center rounded-[8px] border transition-all ${
            watchlistOnly
              ? "bg-[#f5a623]/10 border-[#f5a623]/50 text-[#f5a623]"
              : "bg-[#071d43] border-white/[0.08] text-white/40 hover:text-white/70"
          }`}
        >
          <Star className="w-4 h-4" />
        </button>

        {/* Size by — portfolio mode uses automatic sizing */}
        {appMode === 'market' && (
          <Select value={sizeMetric} onValueChange={setSizeMetric}>
            <SelectTrigger className="h-8 w-[130px] bg-[#071d43] border-white/[0.08] text-xs text-white/80 rounded-[8px]">
              <SelectValue placeholder="Size by" />
            </SelectTrigger>
            <SelectContent className="bg-[#0f2245] border-white/10 text-white text-xs">
              <SelectItem value="floorChange24h">% Change 24h</SelectItem>
              <SelectItem value="volume24h">Vol 24h</SelectItem>
              <SelectItem value="floorPrice">Floor Price</SelectItem>
              <SelectItem value="listedCount">Listed Count</SelectItem>
            </SelectContent>
          </Select>
        )}

        {/* Refresh */}
        <button
          onClick={onRefresh}
          title="Refresh data"
          disabled={isRefreshing}
          className="h-8 w-8 flex items-center justify-center rounded-[8px] border bg-[#071d43] border-white/[0.08] text-white/50 hover:text-white/80 transition-all disabled:opacity-40"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
        </button>

        {/* View toggle */}
        <div className="flex items-center bg-[#071d43]/70 rounded-[8px] p-[3px] gap-[1px] border border-white/[0.06]">
          <button onClick={() => setViewMode("bubbles")} className={PILL(viewMode === "bubbles")} title="Bubble view">
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setViewMode("list")} className={PILL(viewMode === "list")} title="List view">
            <List className="w-3.5 h-3.5" />
          </button>
        </div>

        <DataStatusBadge source={source} />
      </div>
    </div>
  );
}
