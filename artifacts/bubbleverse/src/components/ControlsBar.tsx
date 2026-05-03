import { useStore } from "@/store/useStore";
import { DataStatusBadge } from "./DataStatusBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BadgeCheck, Star, LayoutGrid, List } from "lucide-react";

const PILL = (active: boolean) =>
  `px-3 py-1 rounded-[6px] text-xs font-medium transition-all border select-none cursor-pointer ${
    active
      ? "bg-[#071d43] border-[#16ff9d]/60 text-white shadow-[0_0_8px_rgba(22,255,157,0.25)]"
      : "bg-transparent border-transparent text-white/50 hover:text-white/80"
  }`;

export function ControlsBar({ source }: { source: "opensea" | "reservoir" | "coingecko" | "mock" | null }) {
  const {
    timeframe, setTimeframe,
    sortBy, setSortBy,
    sizeMetric, setSizeMetric,
    viewMode, setViewMode,
    verifiedOnly, setVerifiedOnly,
    watchlistOnly, setWatchlistOnly,
  } = useStore();

  const timeframes = ["1h", "6h", "24h", "7d", "30d"];

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-[#041128] border-b border-white/[0.06] overflow-x-auto shrink-0 min-h-[52px] md:justify-between [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none' }}>
      {/* ── Left cluster ── */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Timeframe pills */}
        <div className="flex items-center bg-[#071d43]/70 rounded-[8px] p-[3px] gap-[1px] border border-white/[0.06]">
          {timeframes.map((tf) => (
            <button key={tf} onClick={() => setTimeframe(tf)} className={PILL(timeframe === tf)}>
              {tf}
            </button>
          ))}
        </div>

        {/* Chain pills */}
        <div className="hidden md:flex items-center bg-[#071d43]/70 rounded-[8px] p-[3px] gap-[1px] border border-white/[0.06]">
          <button className={PILL(true)}>ETH</button>
          <button disabled className="px-3 py-1 rounded-[6px] text-xs text-white/25 cursor-not-allowed select-none border border-transparent">
            Base
          </button>
          <button disabled className="px-3 py-1 rounded-[6px] text-xs text-white/25 cursor-not-allowed select-none border border-transparent">
            SOL
          </button>
        </div>
      </div>

      {/* ── Right cluster ── */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Size by */}
        <Select value={sizeMetric} onValueChange={setSizeMetric}>
          <SelectTrigger className="h-8 w-[130px] bg-[#071d43] border-white/[0.08] text-xs text-white/80 rounded-[8px]">
            <SelectValue placeholder="Size by" />
          </SelectTrigger>
          <SelectContent className="bg-[#0f2245] border-white/10 text-white text-xs">
            <SelectItem value="volume24h">Vol 24h</SelectItem>
            <SelectItem value="volume7d">Vol 7d</SelectItem>
            <SelectItem value="floorPrice">Floor Price</SelectItem>
            <SelectItem value="floorChange24h">% Change (timeframe)</SelectItem>
            <SelectItem value="sales24h">Sales 24h</SelectItem>
            <SelectItem value="bubbleScore">Bubble Score</SelectItem>
            <SelectItem value="marketCapEstimate">Mkt Cap</SelectItem>
            <SelectItem value="holders">Holders</SelectItem>
          </SelectContent>
        </Select>

        {/* Sort by */}
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="h-8 w-[130px] bg-[#071d43] border-white/[0.08] text-xs text-white/80 rounded-[8px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent className="bg-[#0f2245] border-white/10 text-white text-xs">
            <SelectItem value="volume24h">Sort: Vol 24h</SelectItem>
            <SelectItem value="volume7d">Sort: Vol 7d</SelectItem>
            <SelectItem value="floorPrice">Sort: Floor</SelectItem>
            <SelectItem value="floorChange24h">Sort: Change</SelectItem>
            <SelectItem value="sales24h">Sort: Sales</SelectItem>
            <SelectItem value="bubbleScore">Sort: Score</SelectItem>
          </SelectContent>
        </Select>

        {/* Verified toggle */}
        <button
          onClick={() => setVerifiedOnly(!verifiedOnly)}
          title="Verified only"
          className={`h-8 w-8 flex items-center justify-center rounded-[8px] border transition-all ${
            verifiedOnly
              ? "bg-[#16ff9d]/10 border-[#16ff9d]/50 text-[#16ff9d]"
              : "bg-[#071d43] border-white/[0.08] text-white/40 hover:text-white/70"
          }`}
        >
          <BadgeCheck className="w-4 h-4" />
        </button>

        {/* Watchlist toggle */}
        <button
          onClick={() => setWatchlistOnly(!watchlistOnly)}
          title="Watchlist only"
          className={`h-8 w-8 flex items-center justify-center rounded-[8px] border transition-all ${
            watchlistOnly
              ? "bg-[#f5a623]/10 border-[#f5a623]/50 text-[#f5a623]"
              : "bg-[#071d43] border-white/[0.08] text-white/40 hover:text-white/70"
          }`}
        >
          <Star className="w-4 h-4" />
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
