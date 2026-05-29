import { useStore } from "@/store/useStore";
import type { Timeframe } from "@/store/useStore";
import { RefreshCw } from "lucide-react";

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

const SORTS: Array<{ value: string; label: string }> = [
  { value: "volume24h", label: "Top Movers" },
  { value: "gainers",   label: "Gainers"    },
  { value: "losers",    label: "Losers"     },
  { value: "floorPrice", label: "Floor Price" },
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
  const { timeframe, setTimeframe, sortBy, setSortBy } = useStore();
  const tf = (timeframe === "day" || timeframe === "week" || timeframe === "month" || timeframe === "year") ? timeframe : "day";

  return (
    <div className="w-full bg-[#041128] px-4 sm:px-6 lg:px-8 pt-3 pb-3">
      <div className="w-full flex items-center gap-2 flex-wrap">
        {SORTS.map((s) => (
          <button key={s.value} onClick={() => setSortBy(s.value)} className={pillClass(sortBy === s.value)}>
            {s.label}
          </button>
        ))}

        <div className="h-6 w-px bg-white/10 mx-1 hidden sm:block" />

        {TIMEFRAMES.map((t) => (
          <button key={t.value} onClick={() => setTimeframe(t.value)} className={pillClass(tf === t.value)}>
            {t.label}
          </button>
        ))}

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
    </div>
  );
}
