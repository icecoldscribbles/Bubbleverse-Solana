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

  const memeQuery = useMemeCoins(apiSortBy, 60);

  // Responsive bubble-count target — matched to the NFT page's main-movers feel:
  //   desktop  (≥1024px): 35–50 bubbles  → target 42
  //   tablet   (≥640px):  25–35 bubbles  → target 30
  //   mobile   (<640px):  15–25 bubbles  → target 20
  const [bubbleTarget, setBubbleTarget] = useState(42);
  useEffect(() => {
    const recalc = () => {
      const w = window.innerWidth;
      setBubbleTarget(w >= 1024 ? 42 : w >= 640 ? 30 : 20);
    };
    recalc();
    window.addEventListener("resize", recalc);
    return () => window.removeEventListener("resize", recalc);
  }, []);
  const coins = memeQuery.data?.memecoins ?? [];

  const visible: MemeCoin[] = useMemo(() => {
    let list = coins;
    if (filter === "watchlist") {
      const set = new Set(watchlist);
      list = list.filter((c) => set.has(c.mint) || set.has(c.symbol.toLowerCase()));
    }
    return list;
  }, [coins, filter, watchlist]);

  // Visual-only filler symbols. Used SPARINGLY — only enough to reach the
  // responsive target if the live Dexscreener feed comes up short. Never
  // appears in the table or links out.
  const FILLER_SYMBOLS = [
    "SIGMA","CATANA","WEN","MANEKI","MICHI","MOTHER","BILLY","TREMP","BODEN","PUPS",
    "HARAMBE","PEANUT","LUCE","ZEREBRO","AI16Z","ELIZA","ARC","GRIFT","UFD","PNUT",
    "ANALOS","SHARK","DUKO","BANANA","MOG","TURBO","NEIRO","BABYDOGE","LADYS","MOCHI",
    "SLOTH","DEGEN","CHUDS","NPC","DOGGO","KITTY","TOAD","FROG","BANK","KOMA",
    "JAILSTOOL","WOLF","SUNDOG","BABYBONK","GME","ANSEM","SMOKE","TENGU","COZY","FOXY",
  ];

  const bubbleCollections = useMemo(() => {
    const real = visible.slice(0, bubbleTarget).map((c) => memeCoinToCollection(c, metric, timeKey));
    if (real.length >= bubbleTarget) return real;

    // Top up to the responsive target only — never over-fill the field.
    // Hash-based pseudo-random so values stay stable across re-renders.
    const hash = (s: string): number => {
      let h = 2166136261 >>> 0;
      for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
      return (h >>> 0);
    };
    const rand = (seed: number, salt: string): number => {
      const x = hash(`${seed}-${salt}-${timeKey}`);
      return (x % 100000) / 100000;
    };

    const usedSymbols = new Set(real.map((c) => (c.symbol ?? "").toUpperCase()));
    const fillers: NFTCollection[] = [];
    for (let i = 0; i < FILLER_SYMBOLS.length && real.length + fillers.length < bubbleTarget; i++) {
      const sym = FILLER_SYMBOLS[i]!;
      if (usedSymbols.has(sym)) continue;
      const seed = hash(sym);
      const change = (rand(seed, "chg") * 20) - 10;       // −10% .. +10%
      const price  = Math.pow(10, rand(seed, "px") * 4 - 4); // 1e-4 .. 1
      const mcap   = (rand(seed, "mc") * 80 + 4) * 1_000_000;
      fillers.push({
        id: `filler-${sym}`,
        slug: `filler-${sym.toLowerCase()}`,
        symbol: sym,
        collectionAddress: `filler-${sym}`,
        name: sym,
        chain: "solana",
        image: null,
        banner: null,
        description: "Solana meme coin (live data unavailable — visual only)",
        floorPrice: price,
        floorCurrency: "USD",
        floorChange1h:  change * 0.3,
        floorChange24h: change,
        floorChange7d:  change * 2.1,
        floorChange30d: null,
        volume24h: mcap * 0.05,
        volume7d: null,
        volume30d: null,
        sales24h: null,
        listedCount: null,
        totalSupply: null,
        holders: null,
        marketCapEstimate: mcap,
        verified: false,
        marketplaceUrl: `https://dexscreener.com/solana?q=${sym}`,
        marketplaces: {},
        bubbleScore: null,
        topOffer: null,
        dataSource: "mock",
      });
    }
    return [...real, ...fillers];
  }, [visible, metric, timeKey, bubbleTarget]);

  const handleRefresh = useCallback(() => { memeQuery.refetch(); }, [memeQuery]);
  const isLoading = memeQuery.isLoading;
  const isError = memeQuery.isError;

  return (
    <div className="bg-[#041128] min-h-screen">
      <Navbar />

      {/* Spacer for fixed header */}
      <div className="h-[64px] sm:h-[68px]" />

      <NavTabs />

      {/* Filter strip */}
      <section className="px-4 sm:px-6 lg:px-8 pt-2">
        <div className="w-full flex flex-wrap items-center gap-2 sm:gap-3">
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

      {/* Full-screen bubble field — CryptoBubbles-style. No hero copy, no
          overlays, no CTAs. Bubbles fill the available space cleanly between
          the filter row and the table below. */}
      <section
        id="meme-bubbles"
        className="relative w-full overflow-hidden mt-2"
        style={{
          height: "calc(100vh - 180px)",
          minHeight: 560,
          backgroundColor: "#041128",
          backgroundImage: [
            "radial-gradient(ellipse 55% 45% at 18% 28%, rgba(22,255,157,0.08) 0%, transparent 70%)",
            "radial-gradient(ellipse 50% 40% at 82% 72%, rgba(246,69,222,0.08) 0%, transparent 70%)",
            "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(7,29,67,0.45) 0%, rgba(4,17,40,0.92) 70%, #041128 100%)",
            "radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)",
          ].join(", "),
          backgroundSize: "auto, auto, auto, 28px 28px",
        }}
      >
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
      </section>

      {/* Stats ribbon */}
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="w-full flex items-center justify-between gap-4 py-2 border-t border-b border-white/[0.05] text-[12px] text-white/55">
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
