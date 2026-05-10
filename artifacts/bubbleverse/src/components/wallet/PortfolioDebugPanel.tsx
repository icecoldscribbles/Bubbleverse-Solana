interface PortfolioDebugPanelProps {
  connected: boolean;
  publicKey: string | null;
  adapterName: string | null;
  heliusKeyPresent: boolean | null;
  heliusRpcPresent: boolean | null;
  queryStatus: "idle" | "pending" | "success" | "error";
  portfolioSource: string | undefined;
  rawNftTotal: number | null | undefined;
  mappedNftCount: number;
}

const ROW = "flex items-start justify-between gap-4 py-[3px]";
const LBL = "text-white/35 text-[10px] font-mono shrink-0";
const VAL = "text-[10px] font-mono text-right truncate max-w-[160px]";

function Val({ children, color }: { children: React.ReactNode; color?: string }) {
  return <span className={`${VAL} ${color ?? "text-white/75"}`}>{children}</span>;
}

function boolColor(val: boolean | null) {
  if (val === null) return "text-white/25";
  return val ? "text-[#16ff9d]" : "text-[#f645de]";
}
function boolLabel(val: boolean | null) {
  if (val === null) return "—";
  return val ? "true ✓" : "false ✗";
}

function statusColor(s: string) {
  if (s === "success") return "text-[#16ff9d]";
  if (s === "error")   return "text-[#f645de]";
  if (s === "pending") return "text-[#f5a623] animate-pulse";
  return "text-white/35";
}

function keyFromSource(source: string | undefined, status: string) {
  if (status === "idle" || status === "pending") return { color: "text-white/35", label: "—" };
  if (source === "none")   return { color: "text-[#f645de]", label: "false ✗" };
  if (source === "helius") return { color: "text-[#16ff9d]",  label: "true ✓" };
  if (source === "error")  return { color: "text-[#f5a623]",  label: "true (err)" };
  return { color: "text-white/35", label: "—" };
}

export function PortfolioDebugPanel({
  connected,
  publicKey,
  adapterName,
  heliusKeyPresent,
  heliusRpcPresent,
  queryStatus,
  portfolioSource,
  rawNftTotal,
  mappedNftCount,
}: PortfolioDebugPanelProps) {
  const { color: keyColor, label: keyLabel } = keyFromSource(portfolioSource, queryStatus);

  return (
    <div
      className="fixed bottom-4 left-4 z-[200] w-[300px] pointer-events-none"
      aria-hidden="true"
    >
      <div className="bg-[#020e22]/92 backdrop-blur-sm border border-[#16ff9d]/20 rounded-xl overflow-hidden shadow-2xl">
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

        <div className="px-3 py-2 space-y-[1px] divide-y divide-white/[0.04]">

          <div className={ROW}>
            <span className={LBL}>connected</span>
            <Val color={connected ? "text-[#16ff9d]" : "text-[#f645de]"}>{String(connected)}</Val>
          </div>

          <div className={ROW}>
            <span className={LBL}>publicKey</span>
            <Val color={publicKey ? "text-white/75" : "text-white/25"}>
              {publicKey ? `${publicKey.slice(0, 6)}…${publicKey.slice(-4)}` : "null"}
            </Val>
          </div>

          <div className={ROW}>
            <span className={LBL}>adapter</span>
            <Val color={adapterName ? "text-white/75" : "text-white/25"}>
              {adapterName ?? "null"}
            </Val>
          </div>

          <div className={ROW}>
            <span className={LBL}>helius key</span>
            <Val color={boolColor(heliusKeyPresent)}>{boolLabel(heliusKeyPresent)}</Val>
          </div>

          <div className={ROW}>
            <span className={LBL}>helius rpc</span>
            <Val color={boolColor(heliusRpcPresent)}>{boolLabel(heliusRpcPresent)}</Val>
          </div>

          <div className={ROW}>
            <span className={LBL}>nft api status</span>
            <Val color={statusColor(queryStatus)}>{queryStatus}</Val>
          </div>

          <div className={ROW}>
            <span className={LBL}>api key (runtime)</span>
            <Val color={keyColor}>{keyLabel}</Val>
          </div>

          <div className={ROW}>
            <span className={LBL}>raw nft total</span>
            <Val color={rawNftTotal != null && rawNftTotal > 0 ? "text-[#16ff9d]" : "text-white/35"}>
              {rawNftTotal != null ? String(rawNftTotal) : "—"}
            </Val>
          </div>

          <div className={ROW}>
            <span className={LBL}>mapped & rendered</span>
            <Val color={mappedNftCount > 0 ? "text-[#16ff9d]" : "text-white/35"}>
              {mappedNftCount}
            </Val>
          </div>

        </div>
      </div>
    </div>
  );
}
