import { useStore } from "@/store/useStore";
import { Star, LayoutGrid, List, RefreshCw, BarChart2, Wallet } from "lucide-react";

interface ControlsBarProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

const PILL = (active: boolean) =>
  `px-3 py-1 rounded-[6px] text-xs font-medium transition-all border select-none cursor-pointer ${
    active
      ? "bg-[#071d43] border-[#16ff9d]/60 text-white shadow-[0_0_8px_rgba(22,255,157,0.25)]"
      : "bg-transparent border-transparent text-white/50 hover:text-white/80"
  }`;

const SORT_TABS = [
  { value: "volume24h",  label: "Trending"   },
  { value: "gainers",    label: "Gainers"    },
  { value: "losers",     label: "Losers"     },
  { value: "floorPrice", label: "High Floor" },
] as const;

export function ControlsBar({ onRefresh, isRefreshing }: ControlsBarProps) {
  const {
    sortBy, setSortBy,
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
      bumpWalletInputFocus();
    }
  };

  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 bg-[#041128] border-b border-white/[0.06] overflow-x-auto shrink-0 min-h-[52px] [&::-webkit-scrollbar]:hidden"
      style={{ scrollbarWidth: "none" }}
    >

      {/* Sort tabs — market mode only */}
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

      {/* Right cluster */}
      <div className="flex items-center gap-2 shrink-0">

        {/* Watchlist star — market mode only */}
        {!isPortfolio && (
          <button
            onClick={() => setWatchlistOnly(!watchlistOnly)}
            title={watchlistOnly ? "Show all collections" : "Watchlist only"}
            className={`h-8 w-8 flex items-center justify-center rounded-[8px] border transition-all ${
              watchlistOnly
                ? "bg-[#f5a623]/10 border-[#f5a623]/50 text-[#f5a623]"
                : "bg-[#071d43] border-white/[0.08] text-white/40 hover:text-white/70"
            }`}
          >
            <Star className="w-4 h-4" />
          </button>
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

        {/* Bubble / List toggle */}
        <div className="flex items-center bg-[#071d43]/70 rounded-[8px] p-[3px] gap-[1px] border border-white/[0.06]">
          <button onClick={() => setViewMode("bubbles")} className={PILL(viewMode === "bubbles")} title="Bubble view">
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setViewMode("list")} className={PILL(viewMode === "list")} title="List view">
            <List className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Market View | Portfolio View */}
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
            title={searchedWalletAddress ? "Wallet portfolio" : "Paste a wallet address to view portfolio"}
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
