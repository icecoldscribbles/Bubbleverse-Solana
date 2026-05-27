import type { MemeCoin } from "./memecoins-types.js";

const DS_BASE = "https://api.dexscreener.com";
const TTL_MS = 60_000;

type CacheEntry<T> = { data: T; expires: number };
const cache = new Map<string, CacheEntry<unknown>>();

function cget<T>(key: string): T | null {
  const e = cache.get(key);
  return e && Date.now() < e.expires ? (e.data as T) : null;
}
function cset<T>(key: string, data: T, ttl = TTL_MS) {
  cache.set(key, { data, expires: Date.now() + ttl });
}

/**
 * CANONICAL meme coin mint allowlist.
 *
 * We resolve trading metadata by querying Dexscreener's `/tokens/{addresses}`
 * endpoint with these exact mint addresses, not by fuzzy symbol search. This
 * guarantees that the `tradeUrl` (Jupiter `SOL-<mint>` deep link) can never
 * route a user to a scam clone — only mints in this allowlist are ever
 * returned to the frontend.
 *
 * If you add a new meme coin here, verify the mint against an authoritative
 * source (Birdeye, Solscan, the project's official channels) FIRST.
 */
const CANONICAL_MEME_MINTS: ReadonlyArray<{ symbol: string; name: string; mint: string }> = [
  { symbol: "BONK",     name: "Bonk",                   mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263" },
  { symbol: "WIF",      name: "dogwifhat",              mint: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm" },
  { symbol: "POPCAT",   name: "Popcat",                 mint: "7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr" },
  { symbol: "MEW",      name: "cat in a dogs world",    mint: "MEW1gQWJ3nEXg2qgERiKu7FAFj79PHvQVREQUzScPP5"  },
  { symbol: "BOME",     name: "BOOK OF MEME",           mint: "ukHH6c7mMyiWCf1b9pnWe25TSpkDDt3H5pQZgZ74J82"  },
  { symbol: "MUMU",     name: "Mumu the Bull",          mint: "5LafQUrVco6o7KMz42eqVEJ9LW31StPyGjeeu5sKoMtA"  },
  { symbol: "PONKE",    name: "Ponke",                  mint: "5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC"  },
  { symbol: "SLERF",    name: "SLERF",                  mint: "7BgBvyjrZX1YKz4oh9mjb8ZScatkkwb8DzFx7LoiVkM3"  },
  { symbol: "MYRO",     name: "Myro",                   mint: "HhJpBhRRn4g56VsyLuT8DL5Bv31HkXqsrahTTUCZeZg4"  },
  { symbol: "GIGA",     name: "GIGACHAD",               mint: "63LfDmNb3MQ8mw9MtZ2To9bEA2M71kZUUGq5tiJxcqj9"  },
  { symbol: "FWOG",     name: "Fwog",                   mint: "A8C3xuqscfmyLrte3VmTqrAq8kgMASius9AFNANwpump"  },
  { symbol: "GOAT",     name: "Goatseus Maximus",       mint: "CzLSujWBLFsSjncfkh59rUFqvafWcY5tzedWJSuypump"  },
  { symbol: "ACT",      name: "Act I: The AI Prophecy", mint: "GJAFwWjJ3vnTsrQVabjBVK2TYB1YtRCQXRDfDgUnpump" },
  { symbol: "CHILLGUY", name: "Just a chill guy",       mint: "Df6yfrKC8kZE3KNkrHERKzAetSxbrWeniQfyJY4Jpump"  },
  { symbol: "RETARDIO", name: "Retardio",               mint: "6ogzHhzdrQr9Pgv6hZ2MNze7UrzBMAFyBBWUYp1Fhitx"  },
  { symbol: "FARTCOIN", name: "Fartcoin",               mint: "9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump"  },
  { symbol: "MOODENG",  name: "Moo Deng",               mint: "ED5nyyWEzpPPiWimP8vYm7sD7TD3LAt3Q3gRTWHzPJBY"  },
  { symbol: "LOCKIN",   name: "LOCK IN",                mint: "8Ki8DpuWNxu9VsS3kQbarsCWMcFGWkzzA8pUPto9zBd5"  },
  // ── Verified additions (Birdeye/Solscan cross-checked) ──────────────────────
  { symbol: "WEN",      name: "Wen",                    mint: "WENWENvqqNya429ubCdR81ZmD69brwQaaBYY6p3LCpk"  },
  { symbol: "SAMO",     name: "Samoyedcoin",            mint: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU"  },
  { symbol: "MOTHER",   name: "MOTHER IGGY",            mint: "3S8qX1MsMqRbiwKg2cQyx7nis1oHMgaCuc9c4VfvVdPN"  },
  { symbol: "PENGU",    name: "Pudgy Penguins",         mint: "2zMMhcVQEXDtdE6vsFS7S7D5oUodfJHE8vd1gnBouauv"  },
  { symbol: "MICHI",    name: "michi",                  mint: "5mbK36SZ7J19An8jFochhQS4of8g6BwUjbeCSxBSoWdp"  },
  { symbol: "MANEKI",   name: "MANEKI",                 mint: "25hAyBQfoDhfWx9ay6rarbgvWGwDdNqcHsXS3jQ3mTDJ"  },
  { symbol: "TRUMP",    name: "OFFICIAL TRUMP",         mint: "6p6xgHyF7AeE6TZkSmFsko444wqoP15icUSqi2jfGiPN"  },
  { symbol: "AI16Z",    name: "ai16z",                  mint: "HeLp6NuQkmYB4pYWo2zYs22mESHXPQYzXbB8n4V98jwC"  },
];

interface DSPair {
  chainId: string;
  dexId: string;
  url: string;
  baseToken: { address: string; name: string; symbol: string };
  quoteToken: { symbol: string };
  priceUsd?: string | null;
  priceChange?: { m5?: number; h1?: number; h6?: number; h24?: number };
  volume?: { m5?: number; h1?: number; h6?: number; h24?: number };
  liquidity?: { usd?: number; base?: number; quote?: number };
  fdv?: number;
  marketCap?: number;
  info?: { imageUrl?: string };
}
interface DSTokensResponse { pairs: DSPair[] | null }

/** Score = canonical-pair likelihood (mcap > volume > liquidity, log-weighted). */
function pairScore(p: DSPair): number {
  const mcap = p.marketCap ?? p.fdv ?? 0;
  const vol  = p.volume?.h24 ?? 0;
  const liq  = p.liquidity?.usd ?? 0;
  const mcapWeight = mcap > 0 ? Math.log10(mcap + 1) : 0;
  const volWeight  = vol  > 0 ? Math.log10(vol  + 1) : 0;
  const liqWeight  = liq  > 0 ? Math.log10(liq  + 1) : 0;
  return mcapWeight * 3 + volWeight * 2 + liqWeight;
}

/** Validate that a numeric field is a finite number (rejects NaN, Infinity, strings). */
function finite(n: unknown): number | null {
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

function normalize(entry: { symbol: string; name: string; mint: string }, pair: DSPair): MemeCoin {
  const liq  = finite(pair.liquidity?.usd);
  const mcap = finite(pair.marketCap) ?? finite(pair.fdv);
  const priceParsed = pair.priceUsd != null ? Number(pair.priceUsd) : NaN;
  return {
    name:    entry.name,        // ← always our trusted display name
    symbol:  entry.symbol,      // ← always our trusted symbol
    mint:    entry.mint,        // ← always the allowlisted mint (NEVER the pair's reported address)
    logoURI: pair.info?.imageUrl ?? null,
    priceUsd:       Number.isFinite(priceParsed) ? priceParsed : null,
    priceChange1h:  finite(pair.priceChange?.h1),
    priceChange24h: finite(pair.priceChange?.h24),
    priceChange7d:  null, // Dexscreener pair payload does not expose 7d
    volume24h:      finite(pair.volume?.h24),
    marketCap:      mcap,
    liquidity:      liq,
    holders:        null,
    tradeUrl:       `https://jup.ag/swap/SOL-${entry.mint}`,
    pairUrl:        pair.url ?? `https://dexscreener.com/solana/${entry.mint}`,
    source:         "dexscreener",
  };
}

export async function fetchMemeCoins(
  log: { warn: (o: object, m?: string) => void } = { warn: () => {} },
): Promise<MemeCoin[]> {
  const key = "memecoins-canonical-v2";
  const cached = cget<MemeCoin[]>(key);
  if (cached) return cached;

  // Dexscreener `/tokens` accepts up to 30 comma-separated addresses; we have 18.
  const addresses = CANONICAL_MEME_MINTS.map((e) => e.mint).join(",");
  const url = `${DS_BASE}/latest/dex/tokens/${addresses}`;

  let json: DSTokensResponse;
  try {
    const res = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      throw new Error(`Dexscreener ${res.status}`);
    }
    json = (await res.json()) as DSTokensResponse;
  } catch (err) {
    log.warn({ err: (err as Error).message }, "Dexscreener tokens fetch failed");
    throw err;
  }

  const allPairs = (json.pairs ?? []).filter((p) => p.chainId === "solana");

  // Group pairs by canonical mint (only solana pairs whose baseToken.address matches one of ours).
  const byMint = new Map<string, DSPair[]>();
  for (const p of allPairs) {
    const addr = p.baseToken?.address;
    if (!addr) continue;
    const list = byMint.get(addr) ?? [];
    list.push(p);
    byMint.set(addr, list);
  }

  const coins: MemeCoin[] = [];
  for (const entry of CANONICAL_MEME_MINTS) {
    const pairs = byMint.get(entry.mint);
    if (!pairs || pairs.length === 0) continue;
    const best = pairs.reduce((b, p) => (b == null || pairScore(p) > pairScore(b) ? p : b), pairs[0]!);
    coins.push(normalize(entry, best));
  }

  if (coins.length === 0) {
    throw new Error("Dexscreener returned no canonical meme coin pairs");
  }
  cset(key, coins);
  return coins;
}
