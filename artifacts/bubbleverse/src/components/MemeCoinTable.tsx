import { useState } from "react";
import type { MemeCoin } from "@/lib/memecoin-types";
import { ExternalLink } from "lucide-react";

type SortKey = "marketCap" | "volume" | "liquidity" | "price" | "change1h" | "change24h" | "change7d";
type SortDir = "asc" | "desc";

function formatUsd(n: number | null): string {
  if (n == null) return "—";
  if (n >= 1) return `$${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  if (n >= 0.01) return `$${n.toFixed(4)}`;
  return `$${n.toExponential(2)}`;
}
function formatUsdCompact(n: number | null): string {
  if (n == null) return "—";
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(2)}K`;
  return `$${n.toFixed(0)}`;
}
function formatNum(n: number | null): string {
  if (n == null) return "—";
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return n.toLocaleString();
}
function formatPct(n: number | null): string {
  if (n == null) return "—";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}%`;
}
function pctClass(n: number | null): string {
  if (n == null) return "text-white/40";
  if (n > 0) return "text-[#16ff9d]";
  if (n < 0) return "text-[#f645de]";
  return "text-white/55";
}

function Initials({ symbol }: { symbol: string }) {
  return (
    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#16ff9d]/30 to-[#f645de]/30 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white/85 shrink-0">
      {symbol.slice(0, 3)}
    </div>
  );
}

function TokenLogo({ coin }: { coin: MemeCoin }) {
  const [errored, setErrored] = useState(false);
  if (!coin.logoURI || errored) return <Initials symbol={coin.symbol} />;
  return (
    <img
      src={coin.logoURI}
      alt={coin.symbol}
      onError={() => setErrored(true)}
      className="w-7 h-7 rounded-full object-cover shrink-0 bg-white/5"
      loading="lazy"
    />
  );
}

interface Props {
  coins: MemeCoin[];
  isLoading: boolean;
}

export function MemeCoinTable({ coins, isLoading }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>("volume");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const toggleSort = (k: SortKey) => {
    if (k === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir("desc"); }
  };

  const sorted = [...coins].sort((a, b) => {
    const pick = (c: MemeCoin): number => {
      switch (sortKey) {
        case "marketCap": return c.marketCap ?? -Infinity;
        case "volume":    return c.volume24h ?? -Infinity;
        case "liquidity": return c.liquidity ?? -Infinity;
        case "price":     return c.priceUsd ?? -Infinity;
        case "change1h":  return c.priceChange1h ?? -Infinity;
        case "change24h": return c.priceChange24h ?? -Infinity;
        case "change7d":  return c.priceChange7d ?? -Infinity;
      }
    };
    const av = pick(a), bv = pick(b);
    return sortDir === "desc" ? bv - av : av - bv;
  });

  const SortHeader = ({ k, label, className = "" }: { k: SortKey; label: string; className?: string }) => (
    <button
      onClick={() => toggleSort(k)}
      className={`flex items-center gap-1 hover:text-white transition-colors ${className}`}
    >
      {label}
      <span className="text-[9px] opacity-50">{sortKey === k ? (sortDir === "desc" ? "▼" : "▲") : "↕"}</span>
    </button>
  );

  // Single grid template shared by header and every row so columns line up perfectly.
  const GRID = "44px minmax(180px,1.6fr) 100px 80px 80px 80px 110px 110px 110px 90px";

  return (
    <section className="px-4 sm:px-6 lg:px-8 pb-6">
      <div className="w-full">
        <h2 className="text-white text-base font-bold mb-3 tracking-tight">Trending Meme Coins</h2>
        <div className="rounded-2xl border border-white/[0.06] overflow-hidden bg-white/[0.02]">
          <div className="overflow-x-auto">
            <div className="min-w-[960px] text-[13px]">
              {/* Header */}
              <div
                className="grid items-center text-white/45 text-[11px] uppercase tracking-wider border-b border-white/[0.06] bg-white/[0.02] px-4 py-3"
                style={{ gridTemplateColumns: GRID, columnGap: "12px" }}
              >
                <div className="font-medium">#</div>
                <div className="font-medium">Token</div>
                <div className="text-right font-medium"><SortHeader k="price"     label="Price"      className="ml-auto" /></div>
                <div className="text-right font-medium"><SortHeader k="change1h"  label="1h %"       className="ml-auto" /></div>
                <div className="text-right font-medium"><SortHeader k="change24h" label="24h %"      className="ml-auto" /></div>
                <div className="text-right font-medium"><SortHeader k="change7d"  label="7d %"       className="ml-auto" /></div>
                <div className="text-right font-medium"><SortHeader k="volume"    label="Volume"     className="ml-auto" /></div>
                <div className="text-right font-medium"><SortHeader k="marketCap" label="Mkt Cap"    className="ml-auto" /></div>
                <div className="text-right font-medium"><SortHeader k="liquidity" label="Liquidity"  className="ml-auto" /></div>
                <div className="text-right font-medium">Trade</div>
              </div>

              {/* Rows */}
              {isLoading && coins.length === 0 ? (
                <div className="px-4 py-10 text-center text-white/40">Loading meme coins…</div>
              ) : sorted.length === 0 ? (
                <div className="px-4 py-10 text-center text-white/40">No meme coins to display.</div>
              ) : sorted.map((c, i) => (
                <div
                  key={c.mint}
                  className="grid items-center border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors px-4 py-3"
                  style={{ gridTemplateColumns: GRID, columnGap: "12px" }}
                >
                  <div className="text-white/40 font-medium">{i + 1}</div>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <TokenLogo coin={c} />
                    <div className="min-w-0">
                      <div className="text-white font-semibold truncate">{c.name}</div>
                      <div className="text-white/40 text-[11px] font-mono uppercase">{c.symbol}</div>
                    </div>
                  </div>
                  <div className="text-right text-white/85 font-medium tabular-nums">{formatUsd(c.priceUsd)}</div>
                  <div className={`text-right font-semibold tabular-nums ${pctClass(c.priceChange1h)}`}>{formatPct(c.priceChange1h)}</div>
                  <div className={`text-right font-semibold tabular-nums ${pctClass(c.priceChange24h)}`}>{formatPct(c.priceChange24h)}</div>
                  <div className={`text-right font-semibold tabular-nums ${pctClass(c.priceChange7d)}`}>{formatPct(c.priceChange7d)}</div>
                  <div className="text-right text-white/75 tabular-nums">{formatUsdCompact(c.volume24h)}</div>
                  <div className="text-right text-white/75 tabular-nums">{formatUsdCompact(c.marketCap)}</div>
                  <div className="text-right text-white/75 tabular-nums">{formatUsdCompact(c.liquidity)}</div>
                  <div className="text-right">
                    <a
                      href={c.tradeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#16ff9d]/10 hover:bg-[#16ff9d]/20 text-[#16ff9d] text-[12px] font-bold border border-[#16ff9d]/25 hover:border-[#16ff9d]/50 transition-all"
                      title={`Trade ${c.symbol} on Jupiter`}
                    >
                      Trade
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {coins.length > 0 && (
            <div className="px-4 py-2 text-[11px] text-white/35 border-t border-white/[0.04] flex items-center justify-between">
              <span>{coins.length} tokens · Trade routes via Jupiter — opens in a new tab</span>
              <span className="hidden sm:inline">Powered by Dexscreener</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// unused helper retained for legacy: formatNum
void formatNum;
