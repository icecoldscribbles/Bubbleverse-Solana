import { useMemo, useState, useCallback, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { NavTabs } from "@/components/NavTabs";
import { BubbleUniverse } from "@/components/BubbleUniverse";
import { MemeCoinTable } from "@/components/MemeCoinTable";
import { AppFooter } from "@/components/AppFooter";
import { SettingsPanel } from "@/components/SettingsPanel";
import { MenuPanel } from "@/components/MenuPanel";
import { useMemeCoins } from "@/hooks/useMemeCoins";
import type { MemeCoin } from "@/lib/memecoin-types";
import type { NFTCollection } from "@/lib/types";
import { useStore } from "@/store/useStore";
import { RefreshCw, AlertTriangle, WifiOff } from "lucide-react";

type FilterKey = "trending" | "gainers" | "losers" | "volume" | "watchlist";
type TimeKey = "1h" | "6h" | "24h" | "7d";
type MetricKey = "volume" | "marketCap" | "liquidity";

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: "trending",  label: "Trending" },
  { key: "gainers",   label: "Top Gainers" },
  { key: "losers",    label: "Top Losers" },
  { key: "volume",    label: "Highest Volume" },
  { key: "watchlist", label: "Watchlist" },
];

const TIMES: TimeKey[] = ["1h", "6h", "24h", "7d"];
const METRICS: Array<{ key: MetricKey; label: string }> = [
  { key: "volume",    label: "Volume" },
  { key: "marketCap", label: "Market Cap" },
  { key: "liquidity", label: "Liquidity" },
];

/** Synthesize an NFTCollection from a meme coin so BubbleUniverse can render it. */
function memeCoinToCollection(c: MemeCoin, sizeMetric: MetricKey, timeKey: TimeKey): NFTCollection {
  const change =
    timeKey === "1h" ? c.priceChange1h :
    timeKey === "7d" ? c.priceChange7d :
    c.priceChange24h;

  const sizeValue =
    sizeMetric === "marketCap" ? c.marketCap :
    sizeMetric === "liquidity" ? c.liquidity :
    c.volume24h;

  return {
    id: `meme-${c.mint}`,
    slug: c.mint,
    symbol: c.symbol,
    collectionAddress: c.mint,
    name: c.symbol,
    chain: "solana",
    image: c.logoURI,
    banner: null,
    description: c.name,
    floorPrice: c.priceUsd,
    floorCurrency: "USD",
    floorChange1h:  c.priceChange1h,
    floorChange24h: change,
    floorChange7d:  c.priceChange7d,
    floorChange30d: null,
    volume24h: c.volume24h,
    volume7d: null,
    volume30d: null,
    sales24h: null,
    listedCount: null,
    totalSupply: null,
    holders: c.holders,
    marketCapEstimate: sizeValue,
    verified: c.source === "dexscreener",
    marketplaceUrl: c.tradeUrl,
    marketplaces: {},
    bubbleScore: null,
    topOffer: null,
    dataSource: c.source === "dexscreener" ? "coingecko" : "mock",
  };
}

export default function HomePage() {
  const [filter, setFilter] = useState<FilterKey>("trending");
  const [timeKey, setTimeKey] = useState<TimeKey>("24h");
  const [metric, setMetric] = useState<MetricKey>("volume");
  const { watchlist, setSizeMetric } = useStore();

  // BubbleUniverse sizes bubbles by `store.sizeMetric` (a field name on each
  // collection). We pre-bake the user's Volume/MCap/Liquidity choice into the
  // synthesized collection's `marketCapEstimate` field, then force the store's
  // size metric to that key while this page is mounted. NftsPage restores
  // a sensible NFT default on its own mount.
  useEffect(() => {
    setSizeMetric("marketCapEstimate");
  }, [setSizeMetric, metric]);

  const apiSortBy =
    filter === "gainers" ? "gainers" :
    filter === "losers"  ? "losers"  :
    filter === "volume"  ? "volume"  :
    metric === "marketCap" ? "marketCap" :
    metric === "liquidity" ? "liquidity" :
    "volume";

  const memeQuery = useMemeCoins(apiSortBy, 100);
  const coins = memeQuery.data?.memecoins ?? [];

  const visible: MemeCoin[] = useMemo(() => {
    let list = coins;
    if (filter === "watchlist") {
      const set = new Set(watchlist);
      list = list.filter((c) => set.has(c.mint) || set.has(c.symbol.toLowerCase()));
    }
    return list;
  }, [coins, filter, watchlist]);

  const bubbleCollections = useMemo(
    () => visible.slice(0, 50).map((c) => memeCoinToCollection(c, metric, timeKey)),
    [visible, metric, timeKey],
  );

  const handleRefresh = useCallback(() => { memeQuery.refetch(); }, [memeQuery]);
  const isLoading = memeQuery.isLoading;
  const isError = memeQuery.isError;

  return (
    <div className="bg-[#041128] min-h-screen">
      <Navbar />

      {/* Spacer for fixed header */}
      <div className="h-[75px] sm:h-[83px]" />

      <NavTabs />

      {/* Filter strip */}
      <section className="px-3 sm:px-6 pt-4">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={
                  "px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all " +
                  (filter === f.key
                    ? "bg-[#16ff9d]/15 text-[#16ff9d] border border-[#16ff9d]/50"
                    : "bg-white/[0.03] text-white/55 border border-white/[0.06] hover:text-white hover:border-white/20")
                }
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="h-5 w-px bg-white/10 hidden sm:block" />

          <div className="flex items-center gap-1.5">
            {TIMES.map((t) => (
              <button
                key={t}
                onClick={() => setTimeKey(t)}
                className={
                  "px-2.5 py-1.5 rounded-full text-[11px] font-bold uppercase transition-all " +
                  (timeKey === t
                    ? "bg-white/10 text-white border border-white/25"
                    : "bg-transparent text-white/45 border border-white/[0.06] hover:text-white")
                }
              >
                {t}
              </button>
            ))}
          </div>

          <div className="h-5 w-px bg-white/10 hidden sm:block" />

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-white/40 uppercase tracking-wider mr-1">Size</span>
            {METRICS.map((m) => (
              <button
                key={m.key}
                onClick={() => setMetric(m.key)}
                className={
                  "px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-all " +
                  (metric === m.key
                    ? "bg-white/10 text-white border border-white/25"
                    : "bg-transparent text-white/45 border border-white/[0.06] hover:text-white")
                }
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleRefresh}
            disabled={memeQuery.isFetching}
            className="ml-auto h-9 w-9 flex items-center justify-center rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-white/60 hover:text-white transition-all"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${memeQuery.isFetching ? "animate-spin" : ""}`} />
          </button>
        </div>
      </section>

      {/* Full-screen bubble hero — no card, no rounded mask, bleeds edge-to-edge.
          Hero copy is overlaid in the top-left, transparent to pointer events so
          bubbles underneath stay draggable. */}
      <section
        id="meme-bubbles"
        className="relative w-full overflow-hidden"
        style={{
          height: "calc(100vh - 158px)",
          minHeight: 540,
          backgroundColor: "#041128",
          backgroundImage: [
            // Soft neon glow lobes
            "radial-gradient(ellipse 55% 45% at 18% 28%, rgba(22,255,157,0.10) 0%, transparent 70%)",
            "radial-gradient(ellipse 50% 40% at 82% 72%, rgba(246,69,222,0.10) 0%, transparent 70%)",
            "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(7,29,67,0.55) 0%, rgba(4,17,40,0.95) 70%, #041128 100%)",
            // Faint dotted grid for crypto-native feel
            "radial-gradient(rgba(255,255,255,0.035) 1px, transparent 1px)",
          ].join(", "),
          backgroundSize: "auto, auto, auto, 28px 28px",
        }}
      >
        {/* Bubble field — absolute fill */}
        <div className="absolute inset-0">
          {isLoading && bubbleCollections.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <div className="w-14 h-14 rounded-full border-4 border-[#16ff9d]/20 border-t-[#16ff9d] animate-spin" />
                <div className="text-white/40 font-medium tracking-[0.2em] text-xs uppercase">
                  Loading Meme Coins
                </div>
              </div>
            </div>
          ) : isError ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center max-w-sm px-4">
                <div className="w-16 h-16 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center mx-auto mb-4">
                  <WifiOff className="w-7 h-7 text-white/30" />
                </div>
                <div className="text-white/60 text-sm font-semibold mb-1">Meme coin data temporarily unavailable</div>
                <button onClick={handleRefresh} className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60 text-xs hover:text-white">
                  <RefreshCw className="w-3 h-3" /> Retry
                </button>
              </div>
            </div>
          ) : bubbleCollections.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-white/40 text-sm">
              <div className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-[#f5a623]" /> No meme coins match your filters.</div>
            </div>
          ) : (
            <BubbleUniverse
              key={`meme-${metric}-${timeKey}-${bubbleCollections.map((c) => c.id).join(",")}`}
              collections={bubbleCollections}
            />
          )}
        </div>

        {/* Hero safe zone — true left-side opaque panel that fully masks any
            bubbles beneath the hero copy. On mobile it's a top-down gradient
            (since hero stacks above bubbles). On desktop it's a strong left→
            right gradient that fully covers the ~560px text column.
            pointer-events-none keeps bubbles draggable outside the zone. */}
        <div
          className="pointer-events-none absolute inset-0 z-[45] sm:hidden"
          style={{
            background:
              "linear-gradient(180deg, #041128 0%, rgba(4,17,40,0.95) 38%, rgba(4,17,40,0.65) 58%, transparent 78%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 z-[45] hidden sm:block"
          style={{
            background:
              "linear-gradient(100deg, #041128 0%, #041128 28%, rgba(4,17,40,0.95) 40%, rgba(4,17,40,0.55) 52%, transparent 65%)",
          }}
        />

        {/* Hero copy overlay — text z-55 > scrim z-45 > bubble z-index ceiling
            of 40 (BubbleUniverse sets hovered/selected bubbles to zIndex:40),
            so the safe zone is never breached. pointer-events-none on wrapper
            so bubbles outside the safe zone remain draggable; CTAs re-enable. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 px-5 sm:px-10 lg:px-[72px] pt-6 sm:pt-12 lg:pt-16 z-[55]">
          <div className="max-w-[1440px] mx-auto">
            <div className="max-w-[560px] lg:max-w-[640px]">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#16ff9d]/10 border border-[#16ff9d]/30 backdrop-blur-md text-[#16ff9d] text-[10px] sm:text-[11px] font-bold tracking-[0.14em] uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16ff9d] animate-pulse" />
                Solana Meme Coin Radar
              </div>
              <h1
                className="mt-4 sm:mt-5 text-white font-extrabold tracking-tight"
                style={{ fontSize: "clamp(34px, 5.4vw, 64px)", lineHeight: 1.02 }}
              >
                See what's{" "}
                <span className="bg-gradient-to-r from-[#16ff9d] to-[#f645de] bg-clip-text text-transparent">popping</span>
                <br /> on Solana
              </h1>
              <p className="mt-3 sm:mt-4 text-white/70 text-[13px] sm:text-[15px] lg:text-[16px] leading-relaxed max-w-[460px]">
                Track meme coins by price action, volume, liquidity and market moves in one live bubble view.
              </p>
              <div className="mt-5 sm:mt-6 flex flex-col xs:flex-row sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pointer-events-auto">
                <a
                  href="#meme-table"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#16ff9d] text-[#041128] text-[13px] sm:text-[14px] font-bold shadow-[0_0_22px_rgba(22,255,157,0.45)] hover:brightness-110 transition-all whitespace-nowrap"
                >
                  Explore Meme Coins →
                </a>
                <a
                  href="/nfts"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.04] border border-white/15 text-white/85 text-[13px] sm:text-[14px] font-semibold hover:bg-white/[0.08] transition-all whitespace-nowrap"
                >
                  View NFTs
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats ribbon */}
      <div className="px-3 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4 py-2 border-t border-b border-white/[0.05] text-[12px] text-white/55">
          <span>
            Total 24h Volume:{" "}
            <span className="text-white/85 font-semibold">
              {(() => {
                const sum = visible.reduce((a, c) => a + (c.volume24h ?? 0), 0);
                if (sum >= 1e9) return `$${(sum / 1e9).toFixed(2)}B`;
                if (sum >= 1e6) return `$${(sum / 1e6).toFixed(2)}M`;
                return `$${sum.toFixed(0)}`;
              })()}
            </span>
          </span>
          <span>
            Source:{" "}
            <span className={`font-semibold ${memeQuery.data?.source === "dexscreener" ? "text-[#16ff9d]" : "text-[#f5a623]"}`}>
              {memeQuery.data?.source === "dexscreener" ? "Dexscreener live" : "Demo data"}
            </span>
          </span>
          <span>
            Tokens:{" "}
            <span className="text-white/85 font-semibold">{visible.length}</span>
          </span>
        </div>
      </div>

      <div id="meme-table" />
      <MemeCoinTable coins={visible} isLoading={isLoading} />

      <AppFooter />

      <SettingsPanel />
      <MenuPanel />
    </div>
  );
}
