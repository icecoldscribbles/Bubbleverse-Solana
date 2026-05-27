import { useStore } from "@/store/useStore";
import type { Timeframe, AssetMode } from "@/store/useStore";
import { Bookmark, Plus, RefreshCw } from "lucide-react";

interface Props {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

const TIMEFRAMES: Array<{ value: Timeframe; label: string }> = [
  { value: "day",   label: "Day"   },
  { value: "week",  label: "Week"  },
  { value: "month", label: "Month" },
  { value: "year",  label: "Year"  },
];

const ASSETS: Array<{ value: AssetMode; label: string }> = [
  { value: "nft",   label: "NFT"    },
  { value: "token", label: "Tokens" },
];

function pillClass(active: boolean): string {
  return [
    "h-9 px-4 rounded-[6px] text-[14px] font-medium select-none cursor-pointer transition-all",
    active
      ? "bg-[#071d43] text-white border border-[#16ff9d]/60 shadow-[0_0_12px_rgba(22,255,157,0.25)]"
      : "bg-[#071d43]/60 text-white/65 border border-white/[0.05] hover:text-white hover:border-white/15",
  ].join(" ");
}

export function FilterRow({ onRefresh, isRefreshing }: Props) {
  const { timeframe, setTimeframe, assetMode, setAssetMode } = useStore();
  const tf = (timeframe === "day" || timeframe === "week" || timeframe === "month" || timeframe === "year") ? timeframe : "day";

  return (
    <div className="w-full bg-[#041128] px-3 sm:px-6 pt-4 pb-3">
      <div className="max-w-[1440px] mx-auto">
        <div className="flex items-center gap-2 flex-wrap">
          {TIMEFRAMES.map((t) => (
            <button key={t.value} onClick={() => setTimeframe(t.value)} className={pillClass(tf === t.value)}>
              {t.label}
            </button>
          ))}

          <div className="mx-1 sm:mx-3 h-6 w-px bg-white/10" />

          {ASSETS.map((a) => (
            <button key={a.value} onClick={() => setAssetMode(a.value)} className={pillClass(assetMode === a.value)}>
              {a.label}
            </button>
          ))}

          <button
            title="Add filter"
            className="h-9 w-9 flex items-center justify-center rounded-[6px] bg-[#071d43]/60 border border-white/[0.05] text-white/55 hover:text-white hover:border-white/15 transition-all"
          >
            <Plus className="w-4 h-4" />
          </button>

          <div className="flex-1" />

          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh"
            className="h-9 w-9 flex items-center justify-center rounded-[6px] bg-[#071d43]/60 border border-white/[0.05] text-white/55 hover:text-white hover:border-white/15 transition-all disabled:opacity-40"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
          </button>
        </div>

        <button className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-white/55 hover:text-white transition-colors">
          <Bookmark className="w-3.5 h-3.5" />
          Saved Filter
        </button>
      </div>
    </div>
  );
}
