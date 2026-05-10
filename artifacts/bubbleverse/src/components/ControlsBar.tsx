import { useStore } from "@/store/useStore";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Star, LayoutGrid, List, RefreshCw, BarChart2, Wallet } from "lucide-react";

interface ControlsBarProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
  lastUpdatedAt?: number;
}

function formatAgo(ms: number): string {
  const secs = Math.floor((Date.now() - ms) / 1000);
  if (secs < 5)  return "just now";
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.floor(secs / 60);
  return `${mins}m ago`;
}

const PILL = (active: boolean) =>
  `px-3 py-1 rounded-[6px] text-xs font-medium transition-all border select-none cursor-pointer ${
    active
      ? "bg-[#071d43] border-[#16ff9d]/60 text-white shadow-[0_0_8px_rgba(22,255,157,0.25)]"
      : "bg-transparent border-transparent text-white/50 hover:text-white/80"
  }`;

// Timeframe tabs — always visible
const TIMEFRAME_TABS = [
  { value: "24h", label: "Day"   },
  { value: "7d",  label: "Week"  },
  { value: "30d", label: "Month" },
  { value: "all", label: "Year"  },
] as const;

// Market sort tabs — only in market mode
const SORT_TABS = [
  { value: "volume24h",  label: "Trending"   },
  { value: "gainers",    label: "Gainers"    },
  { value: "losers",     label: "Losers"     },
  { value: "floorPrice", label: "High Floor" },
] as const;

export function ControlsBar({ onRefresh, isRefreshing, lastUpdatedAt }: ControlsBarProps) {
  const {
    sortBy, setSortBy,
    timeframe, setTimeframe,
    sizeMetric, setSizeMetric,
    viewMode, setViewMode,
    watchlistOnly, setWatchlistOnly,
    appMode, setAppMode,
    searchedWalletAddress,
    bumpWalletInputFocus,
  } = useStore();

  const isPortfolio = appMode === "portfolio";

  const handleSortTab = (value: string) => {
    setAppMode("market");
    setWatchlistOnly(false);
    setSortBy(value);
  };

  const handleMarketView = () => {
    setAppMode("market");
    setWatchlistOnly(false);
  };

  const handlePortfolioView = () => {
    if (searchedWalletAddress) {
      setAppMode("portfolio");
    } else {
      // Focus the wallet search input in the Navbar
      bumpWalletInputFocus();
    }
  };

  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 bg-[#041128] border-b border-white/[0.06] overflow-x-auto shrink-0 min-h-[52px] [&::-webkit-scrollbar]:hidden"
      style={{ scrollbarWidth: "none" }}
    >

      {/* ── LEFT: Timeframe tabs ── */}
      <div className="flex items-center bg-[#071d43]/70 rounded-[8px] p-[3px] gap-[1px] border border-white/[0.06] shrink-0">
        {TIMEFRAME_TABS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setTimeframe(value)}
            className={PILL(timeframe === value)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── MIDDLE: sort pills (market mode only) ── */}
      {!isPortfolio && (
        <div className="flex items-center bg-[#071d43]/70 rounded-[8px] p-[3px] gap-[1px] border border-white/[0.06] shrink-0">
          {SORT_TABS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => handleSortTab(value)}
              className={PILL(sortBy === value)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* ── RIGHT cluster ── */}
      <div className="flex items-center gap-2 shrink-0">

        {/* Watchlist toggle — market mode only */}
        {!isPortfolio && (
          <button
            onClick={() => setWatchlistOnly(!watchlistOnly)}
            title={watchlistOnly ? "Show all" : "Watchlist only"}
            className={`h-8 w-8 flex items-center justify-center rounded-[8px] border transition-all ${
              watchlistOnly
                ? "bg-[#f5a623]/10 border-[#f5a623]/50 text-[#f5a623]"
                : "bg-[#071d43] border-white/[0.08] text-white/40 hover:text-white/70"
            }`}
          >
            <Star className="w-4 h-4" />
          </button>
        )}

        {/* Size by — market mode only */}
        {!isPortfolio && (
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

        {/* Last updated */}
        {lastUpdatedAt && !isRefreshing && (
          <span className="text-[10px] text-white/25 tabular-nums whitespace-nowrap hidden sm:inline">
            {formatAgo(lastUpdatedAt)}
          </span>
        )}

        {/* Refresh */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh data"
          className="h-8 w-8 flex items-center justify-center rounded-[8px] border bg-[#071d43] border-white/[0.08] text-white/50 hover:text-white/80 transition-all disabled:opacity-40"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
        </button>

        {/* View toggle (bubble / list) */}
        <div className="flex items-center bg-[#071d43]/70 rounded-[8px] p-[3px] gap-[1px] border border-white/[0.06]">
          <button onClick={() => setViewMode("bubbles")} className={PILL(viewMode === "bubbles")} title="Bubble view">
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setViewMode("list")} className={PILL(viewMode === "list")} title="List view">
            <List className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* ── Market View | Portfolio View tab toggle ── */}
        <div className="flex items-center bg-[#071d43]/70 rounded-[8px] p-[3px] gap-[1px] border border-white/[0.06] shrink-0">
          <button
            onClick={handleMarketView}
            className={PILL(!isPortfolio)}
            title="Market view"
          >
            <span className="flex items-center gap-1">
              <BarChart2 className="w-3 h-3" />
              Market View
            </span>
          </button>
          <button
            onClick={handlePortfolioView}
            className={PILL(isPortfolio)}
            title={searchedWalletAddress ? "Your wallet portfolio" : "Paste a wallet address to view portfolio"}
          >
            <span className="flex items-center gap-1">
              <Wallet className="w-3 h-3" />
              Portfolio View
              {!searchedWalletAddress && <span className="text-white/30 text-[10px]">↗</span>}
            </span>
          </button>
        </div>

      </div>
    </div>
  );
}
