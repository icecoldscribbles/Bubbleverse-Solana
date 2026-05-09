interface PortfolioDebugPanelProps {
  connected: boolean;
  publicKey: string | null;
  adapterName: string | null;
  queryStatus: "idle" | "pending" | "success" | "error";
  portfolioSource: string | undefined;
  rawNftTotal: number | null | undefined;
  mappedNftCount: number;
}

const ROW_STYLES = "flex items-start justify-between gap-4 py-[3px]";
const LABEL_STYLES = "text-white/35 text-[10px] font-mono shrink-0";
const VALUE_STYLES = "text-[10px] font-mono text-right truncate max-w-[160px]";

function Val({ children, color }: { children: React.ReactNode; color?: string }) {
  return (
    <span className={`${VALUE_STYLES} ${color ?? "text-white/75"}`}>
      {children}
    </span>
  );
}

function statusColor(status: string) {
  if (status === "success") return "text-[#16ff9d]";
  if (status === "error")   return "text-[#f645de]";
  if (status === "pending") return "text-[#f5a623] animate-pulse";
  return "text-white/35";
}

function keyColor(source: string | undefined, status: string) {
  if (status === "idle" || status === "pending") return "text-white/35";
  if (source === "none") return "text-[#f645de]";
  if (source === "helius" || source === "error") return "text-[#16ff9d]";
  return "text-white/35";
}

function keyLabel(source: string | undefined, status: string) {
  if (status === "idle" || status === "pending") return "—";
  if (source === "none")    return "false ✗";
  if (source === "helius")  return "true ✓";
  if (source === "error")   return "true (API error)";
  return "—";
}

export function PortfolioDebugPanel({
  connected,
  publicKey,
  adapterName,
  queryStatus,
  portfolioSource,
  rawNftTotal,
  mappedNftCount,
}: PortfolioDebugPanelProps) {
  return (
    <div
      className="fixed bottom-4 left-4 z-[200] w-[300px] pointer-events-none"
      aria-hidden="true"
    >
      <div className="bg-[#020e22]/90 backdrop-blur-sm border border-[#16ff9d]/20 rounded-xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 bg-[#16ff9d]/[0.06] border-b border-[#16ff9d]/10">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[#16ff9d] animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-[#16ff9d]/80 uppercase tracking-widest">
              Dev · Portfolio
            </span>
          </div>
          <span className="text-[9px] font-mono text-white/20 uppercase">DEV ONLY</span>
        </div>

        {/* Rows */}
        <div className="px-3 py-2 space-y-[1px] divide-y divide-white/[0.04]">

          <div className={ROW_STYLES}>
            <span className={LABEL_STYLES}>connected</span>
            <Val color={connected ? "text-[#16ff9d]" : "text-[#f645de]"}>
              {String(connected)}
            </Val>
          </div>

          <div className={ROW_STYLES}>
            <span className={LABEL_STYLES}>publicKey</span>
            <Val color={publicKey ? "text-white/75" : "text-white/25"}>
              {publicKey
                ? `${publicKey.slice(0, 6)}…${publicKey.slice(-4)}`
                : "null"}
            </Val>
          </div>

          <div className={ROW_STYLES}>
            <span className={LABEL_STYLES}>adapter</span>
            <Val color={adapterName ? "text-white/75" : "text-white/25"}>
              {adapterName ?? "null"}
            </Val>
          </div>

          <div className={ROW_STYLES}>
            <span className={LABEL_STYLES}>helius key</span>
            <Val color={keyColor(portfolioSource, queryStatus)}>
              {keyLabel(portfolioSource, queryStatus)}
            </Val>
          </div>

          <div className={ROW_STYLES}>
            <span className={LABEL_STYLES}>nft api status</span>
            <Val color={statusColor(queryStatus)}>
              {queryStatus}
            </Val>
          </div>

          <div className={ROW_STYLES}>
            <span className={LABEL_STYLES}>raw nft total</span>
            <Val color={rawNftTotal != null && rawNftTotal > 0 ? "text-[#16ff9d]" : "text-white/35"}>
              {rawNftTotal != null ? String(rawNftTotal) : "—"}
            </Val>
          </div>

          <div className={ROW_STYLES}>
            <span className={LABEL_STYLES}>mapped & rendered</span>
            <Val color={mappedNftCount > 0 ? "text-[#16ff9d]" : "text-white/35"}>
              {mappedNftCount}
            </Val>
          </div>

        </div>
      </div>
    </div>
  );
}
