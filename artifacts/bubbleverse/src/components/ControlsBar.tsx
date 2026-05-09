import { useStore } from "@/store/useStore";
import { DataStatusBadge } from "./DataStatusBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Star, LayoutGrid, List, RefreshCw, Package, Wallet } from "lucide-react";

type DataSource = 'orbis' | 'magiceden' | 'mock' | null;

interface ControlsBarProps {
  source: DataSource;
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

// Market filter tabs — each one also forces market mode
const MARKET_TABS = [
  { value: "volume24h",  label: "Trending"   },
  { value: "gainers",    label: "Gainers"    },
  { value: "losers",     label: "Losers"     },
  { value: "floorPrice", label: "High Floor" },
] as const;

export function ControlsBar({ source, onRefresh, isRefreshing, lastUpdatedAt }: ControlsBarProps) {
  const {
    sortBy, setSortBy,
    sizeMetric, setSizeMetric,
    viewMode, setViewMode,
    watchlistOnly, setWatchlistOnly,
    appMode, setAppMode,
    walletAddress, setWalletModalOpen,
  } = useStore();

  const isPortfolio = appMode === 'portfolio';

  const handleMarketTab = (value: string) => {
    setAppMode('market');
    setWatchlistOnly(false);
    setSortBy(value);
  };

  const handleMyWallet = () => {
    if (walletAddress) {
      setAppMode('portfolio');
    } else {
      setWalletModalOpen(true);
    }
  };

  return (
    <div
      className="flex items-center gap-2 px-3 py-2 bg-[#041128] border-b border-white/[0.06] overflow-x-auto shrink-0 min-h-[52px] [&::-webkit-scrollbar]:hidden"
      style={{ scrollbarWidth: "none" }}
    >
      {/* ── Unified tab bar ── */}
      <div className="flex items-center bg-[#071d43]/70 rounded-[8px] p-[3px] gap-[1px] border border-white/[0.06] shrink-0">
        {MARKET_TABS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => handleMarketTab(value)}
            className={PILL(!isPortfolio && sortBy === value)}
          >
            {label}
          </button>
        ))}

        {/* My Wallet — activates portfolio mode or opens connect modal */}
        <button
          onClick={handleMyWallet}
          className={PILL(isPortfolio)}
          title={walletAddress ? 'View your wallet NFTs' : 'Connect a Solana wallet'}
        >
          <span className="flex items-center gap-1">
            My Wallet
            {!walletAddress && <Wallet className="w-3 h-3 text-white/30" />}
          </span>
        </button>
      </div>

      {/* ── Portfolio sort label (replaces sort pills in portfolio mode) ── */}
      {isPortfolio && (
        <div className="flex items-center gap-1.5 px-3 py-1 bg-[#071d43]/70 rounded-[8px] border border-white/[0.06] text-[10px] text-white/30 shrink-0">
          <Package className="w-3 h-3" />
          <span>Sorted by est. value</span>
        </div>
      )}

      {/* ── Spacer ── */}
      <div className="flex-1" />

      {/* ── Right cluster ── */}
      <div className="flex items-center gap-2 shrink-0">

        {/* Watchlist toggle — only in market mode */}
        {!isPortfolio && (
          <button
            onClick={() => { setWatchlistOnly(!watchlistOnly); }}
            title={watchlistOnly ? "Show all collections" : "Show watchlist only"}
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

        {/* Last updated label */}
        {lastUpdatedAt && !isRefreshing && (
          <span className="text-[10px] text-white/25 tabular-nums whitespace-nowrap hidden sm:inline">
            {formatAgo(lastUpdatedAt)}
          </span>
        )}

        {/* Refresh */}
        <button
          onClick={onRefresh}
          title={lastUpdatedAt ? `Last updated ${formatAgo(lastUpdatedAt)} — click to refresh` : "Refresh data"}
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
