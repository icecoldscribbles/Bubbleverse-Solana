import { useStore } from "@/store/useStore";
import { DataStatusBadge } from "./DataStatusBadge";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export function ControlsBar({ source }: { source: 'opensea' | 'mock' | null }) {
  const { 
    timeframe, setTimeframe, 
    sortBy, setSortBy, 
    viewMode, setViewMode,
    sizeMetric, setSizeMetric 
  } = useStore();

  const timeframes = ['1h', '6h', '24h', '7d', '30d'];

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-[#041128] border-b border-white/5">
      
      {/* Left: Timeframe & Chain */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center bg-[#071d43] rounded-full p-1 border border-white/5">
          {timeframes.map(tf => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                timeframe === tf 
                  ? 'bg-[#071d43] border-[0.5px] border-[#16ff9d] text-white shadow-[0_0_10px_rgba(22,255,157,0.2)]' 
                  : 'text-white/60 hover:text-white border-[0.5px] border-transparent'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>

        <div className="flex items-center bg-[#071d43] rounded-full p-1 border border-white/5 hidden md:flex">
          <button className="px-3 py-1 rounded-full text-xs font-medium bg-[#071d43] border-[0.5px] border-[#16ff9d] text-white">
            Ethereum
          </button>
          <button disabled className="px-3 py-1 rounded-full text-xs font-medium text-white/30 cursor-not-allowed">
            Base
          </button>
          <button disabled className="px-3 py-1 rounded-full text-xs font-medium text-white/30 cursor-not-allowed">
            Solana
          </button>
        </div>
      </div>

      {/* Right: Sort, View, Status */}
      <div className="flex items-center gap-3 flex-wrap">
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-[140px] h-8 bg-[#071d43] border-white/10 text-xs">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="volume24h">Volume 24h</SelectItem>
            <SelectItem value="volume7d">Volume 7d</SelectItem>
            <SelectItem value="floorPrice">Floor Price</SelectItem>
            <SelectItem value="floorChange24h">Floor Change</SelectItem>
            <SelectItem value="sales24h">Sales</SelectItem>
            <SelectItem value="bubbleScore">Bubble Score</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center bg-[#071d43] rounded-full p-1 border border-white/5">
          <button
            onClick={() => setViewMode('bubbles')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              viewMode === 'bubbles' 
                ? 'bg-[#071d43] border-[0.5px] border-[#16ff9d] text-white shadow-[0_0_10px_rgba(22,255,157,0.2)]' 
                : 'text-white/60 hover:text-white border-[0.5px] border-transparent'
            }`}
          >
            Bubbles
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              viewMode === 'list' 
                ? 'bg-[#071d43] border-[0.5px] border-[#16ff9d] text-white shadow-[0_0_10px_rgba(22,255,157,0.2)]' 
                : 'text-white/60 hover:text-white border-[0.5px] border-transparent'
            }`}
          >
            List
          </button>
        </div>

        <div className="hidden lg:block">
          <DataStatusBadge source={source} />
        </div>
      </div>
    </div>
  );
}
