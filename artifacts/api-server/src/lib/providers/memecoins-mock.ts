import type { MemeCoin } from "./memecoins-types.js";

const MOCK: Array<Omit<MemeCoin, "source" | "tradeUrl" | "pairUrl">> = [
  { name: "Bonk",            symbol: "BONK",     mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263.png", priceUsd: 0.0000182, priceChange1h: 1.2,  priceChange24h:  5.62, priceChange7d:  18.4, volume24h: 240_000_000, marketCap: 1_400_000_000, liquidity:  62_000_000, holders: 720_000 },
  { name: "dogwifhat",       symbol: "WIF",      mint: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm.png", priceUsd: 2.12,      priceChange1h: -0.4, priceChange24h: -3.14, priceChange7d:  -8.2, volume24h: 180_000_000, marketCap: 2_120_000_000, liquidity:  48_000_000, holders: 220_000 },
  { name: "Popcat",          symbol: "POPCAT",   mint: "7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr.png", priceUsd: 1.04,      priceChange1h: 0.8,  priceChange24h:  8.21, priceChange7d:  22.1, volume24h:  76_000_000, marketCap: 1_020_000_000, liquidity:  18_000_000, holders: 145_000 },
  { name: "cat in a dogs world", symbol: "MEW",  mint: "MEW1gQWJ3nEXg2qgERiKu7FAFj79PHvQVREQUzScPP5", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/MEW1gQWJ3nEXg2qgERiKu7FAFj79PHvQVREQUzScPP5.png", priceUsd: 0.0042,    priceChange1h: -0.2, priceChange24h:  2.15, priceChange7d:  -4.6, volume24h:  18_500_000, marketCap:   372_000_000, liquidity:   9_200_000, holders:  86_000 },
  { name: "BOOK OF MEME",    symbol: "BOME",     mint: "ukHH6c7mMyiWCf1b9pnWe25TSpkDDt3H5pQZgZ74J82",  logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/ukHH6c7mMyiWCf1b9pnWe25TSpkDDt3H5pQZgZ74J82.png",  priceUsd: 0.0021,    priceChange1h: 1.6,  priceChange24h:  4.78, priceChange7d:   3.1, volume24h:  21_400_000, marketCap:   145_000_000, liquidity:   5_400_000, holders:  68_000 },
  { name: "Mumu the Bull",   symbol: "MUMU",     mint: "5LafQUrVco6o7KMz42eqVEJ9LW31StPyGjeeu5sKoMtA", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/5LafQUrVco6o7KMz42eqVEJ9LW31StPyGjeeu5sKoMtA.png", priceUsd: 0.000038,  priceChange1h: -1.1, priceChange24h: -6.92, priceChange7d: -12.4, volume24h:   3_200_000, marketCap:    38_000_000, liquidity:   1_900_000, holders:  44_000 },
  { name: "Ponke",           symbol: "PONKE",    mint: "5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC.png", priceUsd: 0.18,      priceChange1h: 0.5,  priceChange24h:  3.42, priceChange7d:   9.6, volume24h:   9_600_000, marketCap:   180_000_000, liquidity:   3_800_000, holders:  31_000 },
  { name: "SLERF",           symbol: "SLERF",    mint: "7BgBvyjrZX1YKz4oh9mjb8ZScatkkwb8DzFx7LoiVkM3", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/7BgBvyjrZX1YKz4oh9mjb8ZScatkkwb8DzFx7LoiVkM3.png", priceUsd: 0.16,      priceChange1h: -0.6, priceChange24h: -2.85, priceChange7d:  -7.1, volume24h:   4_100_000, marketCap:   168_000_000, liquidity:   2_200_000, holders:  29_500 },
  { name: "Myro",            symbol: "MYRO",     mint: "HhJpBhRRn4g56VsyLuT8DL5Bv31HkXqsrahTTUCZeZg4", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/HhJpBhRRn4g56VsyLuT8DL5Bv31HkXqsrahTTUCZeZg4.png", priceUsd: 0.041,     priceChange1h: 0.3,  priceChange24h:  1.85, priceChange7d:  -3.4, volume24h:   2_700_000, marketCap:    40_500_000, liquidity:   1_400_000, holders:  22_000 },
  { name: "GIGA",            symbol: "GIGA",     mint: "63LfDmNb3MQ8mw9MtZ2To9bEA2M71kZUUGq5tiJxcqj9", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/63LfDmNb3MQ8mw9MtZ2To9bEA2M71kZUUGq5tiJxcqj9.png", priceUsd: 0.0285,    priceChange1h: 2.4,  priceChange24h: 11.32, priceChange7d:  28.5, volume24h:   8_900_000, marketCap:   285_000_000, liquidity:   3_100_000, holders:  18_500 },
  { name: "Fwog",            symbol: "FWOG",     mint: "A8C3xuqscfmyLrte3VmTqrAq8kgMASius9AFNANwpump", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/A8C3xuqscfmyLrte3VmTqrAq8kgMASius9AFNANwpump.png", priceUsd: 0.078,     priceChange1h: 1.0,  priceChange24h:  6.10, priceChange7d:  14.2, volume24h:   3_400_000, marketCap:    78_000_000, liquidity:   1_800_000, holders:  16_200 },
  { name: "Goatseus Maximus", symbol: "GOAT",    mint: "CzLSujWBLFsSjncfkh59rUFqvafWcY5tzedWJSuypump", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/CzLSujWBLFsSjncfkh59rUFqvafWcY5tzedWJSuypump.png", priceUsd: 0.62,      priceChange1h: -0.8, priceChange24h: -4.21, priceChange7d:  -9.8, volume24h:  12_800_000, marketCap:   620_000_000, liquidity:   4_600_000, holders:  35_000 },
  { name: "Act I: The AI Prophecy", symbol: "ACT", mint: "GJAFwWjJ3vnTsrQVabjBVK2TYB1YtRCQXRDfDgUnpump", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/GJAFwWjJ3vnTsrQVabjBVK2TYB1YtRCQXRDfDgUnpump.png", priceUsd: 0.092,    priceChange1h: 0.6,  priceChange24h:  3.78, priceChange7d:   8.4, volume24h:   2_100_000, marketCap:    92_000_000, liquidity:   1_350_000, holders:  14_800 },
  { name: "Just a chill guy", symbol: "CHILLGUY", mint: "Df6yfrKC8kZE3KNkrHERKzAetSxbrWeniQfyJY4Jpump", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/Df6yfrKC8kZE3KNkrHERKzAetSxbrWeniQfyJY4Jpump.png", priceUsd: 0.21,     priceChange1h: 1.4,  priceChange24h:  7.84, priceChange7d:  19.6, volume24h:   6_400_000, marketCap:   210_000_000, liquidity:   2_800_000, holders:  21_400 },
  { name: "Retardio",        symbol: "RETARDIO", mint: "6ogzHhzdrQr9Pgv6hZ2MNze7UrzBMAFyBBWUYp1Fhitx", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/6ogzHhzdrQr9Pgv6hZ2MNze7UrzBMAFyBBWUYp1Fhitx.png", priceUsd: 0.054,     priceChange1h: -0.3, priceChange24h: -1.85, priceChange7d:   4.8, volume24h:   1_800_000, marketCap:    54_000_000, liquidity:   1_100_000, holders:  12_300 },
  { name: "Fartcoin",        symbol: "FARTCOIN", mint: "9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump.png", priceUsd: 0.48,      priceChange1h: 1.8,  priceChange24h:  9.12, priceChange7d:  24.6, volume24h:  18_400_000, marketCap:   480_000_000, liquidity:   3_900_000, holders:  28_600 },
  { name: "Moo Deng",        symbol: "MOODENG",  mint: "ED5nyyWEzpPPiWimP8vYm7sD7TD3LAt3Q3gRTWHzPJBY", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/ED5nyyWEzpPPiWimP8vYm7sD7TD3LAt3Q3gRTWHzPJBY.png", priceUsd: 0.16,      priceChange1h: -0.5, priceChange24h: -2.41, priceChange7d:   1.2, volume24h:   5_100_000, marketCap:   160_000_000, liquidity:   2_400_000, holders:  19_800 },
  { name: "LOCK IN",         symbol: "LOCKIN",   mint: "8Ki8DpuWNxu9VsS3kQbarsCWMcFGWkzzA8pUPto9zBd5", logoURI: "https://dd.dexscreener.com/ds-data/tokens/solana/8Ki8DpuWNxu9VsS3kQbarsCWMcFGWkzzA8pUPto9zBd5.png", priceUsd: 0.0064,    priceChange1h: 0.2,  priceChange24h:  0.95, priceChange7d:  -2.8, volume24h:     680_000, marketCap:     6_400_000, liquidity:     480_000, holders:   8_900 },
];

function tradeLink(mint: string): string {
  return `https://jup.ag/swap/SOL-${mint}`;
}

function pairLink(mint: string): string {
  return `https://dexscreener.com/solana/${mint}`;
}

export function getMockMemeCoins(limit = 20): MemeCoin[] {
  return MOCK.slice(0, limit).map((t) => ({
    ...t,
    tradeUrl: tradeLink(t.mint),
    pairUrl: pairLink(t.mint),
    source: "mock" as const,
  }));
}
