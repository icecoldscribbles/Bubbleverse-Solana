import type { TokenAsset } from "./tokens-types.js";

const MOCK: Array<Omit<TokenAsset, "source">> = [
  { id: "solana", symbol: "SOL", name: "Solana", image: "https://assets.coingecko.com/coins/images/4128/small/solana.png", priceUsd: 168.42, marketCapUsd: 79_500_000_000, fdvUsd: 99_800_000_000, volume24hUsd: 3_200_000_000, change24hPercent: 2.41, liquidityUsd: null },
  { id: "jupiter-exchange-solana", symbol: "JUP", name: "Jupiter", image: "https://assets.coingecko.com/coins/images/34188/small/jup.png", priceUsd: 0.86, marketCapUsd: 1_320_000_000, fdvUsd: 8_600_000_000, volume24hUsd: 120_000_000, change24hPercent: -1.85, liquidityUsd: null },
  { id: "bonk", symbol: "BONK", name: "Bonk", image: "https://assets.coingecko.com/coins/images/28600/small/bonk.jpg", priceUsd: 0.0000182, marketCapUsd: 1_400_000_000, fdvUsd: 1_640_000_000, volume24hUsd: 240_000_000, change24hPercent: 5.62, liquidityUsd: null },
  { id: "dogwifcoin", symbol: "WIF", name: "dogwifhat", image: "https://assets.coingecko.com/coins/images/33566/small/wif.png", priceUsd: 2.12, marketCapUsd: 2_120_000_000, fdvUsd: 2_120_000_000, volume24hUsd: 180_000_000, change24hPercent: -3.14, liquidityUsd: null },
  { id: "raydium", symbol: "RAY", name: "Raydium", image: "https://assets.coingecko.com/coins/images/13928/small/PSigc4ie_400x400.jpg", priceUsd: 2.83, marketCapUsd: 720_000_000, fdvUsd: 1_580_000_000, volume24hUsd: 65_000_000, change24hPercent: 1.04, liquidityUsd: null },
  { id: "pyth-network", symbol: "PYTH", name: "Pyth Network", image: "https://assets.coingecko.com/coins/images/31924/small/pyth.png", priceUsd: 0.45, marketCapUsd: 1_620_000_000, fdvUsd: 4_500_000_000, volume24hUsd: 84_000_000, change24hPercent: -0.92, liquidityUsd: null },
  { id: "jito-governance-token", symbol: "JTO", name: "Jito", image: "https://assets.coingecko.com/coins/images/33228/small/jto.png", priceUsd: 3.18, marketCapUsd: 380_000_000, fdvUsd: 3_180_000_000, volume24hUsd: 42_000_000, change24hPercent: 2.71, liquidityUsd: null },
  { id: "render-token", symbol: "RENDER", name: "Render", image: "https://assets.coingecko.com/coins/images/11636/small/rndr.png", priceUsd: 5.91, marketCapUsd: 3_060_000_000, fdvUsd: 3_280_000_000, volume24hUsd: 92_000_000, change24hPercent: 4.18, liquidityUsd: null },
  { id: "helium", symbol: "HNT", name: "Helium", image: "https://assets.coingecko.com/coins/images/4284/small/Helium_HNT.png", priceUsd: 4.42, marketCapUsd: 720_000_000, fdvUsd: 990_000_000, volume24hUsd: 14_000_000, change24hPercent: -2.05, liquidityUsd: null },
  { id: "wormhole", symbol: "W", name: "Wormhole", image: "https://assets.coingecko.com/coins/images/35087/small/womrhole_logo_full_color_rgb_2000px_72ppi_fb766ac85a.png", priceUsd: 0.32, marketCapUsd: 940_000_000, fdvUsd: 3_200_000_000, volume24hUsd: 51_000_000, change24hPercent: 0.86, liquidityUsd: null },
  { id: "popcat", symbol: "POPCAT", name: "Popcat", image: "https://assets.coingecko.com/coins/images/33760/small/image.jpg", priceUsd: 1.04, marketCapUsd: 1_020_000_000, fdvUsd: 1_040_000_000, volume24hUsd: 76_000_000, change24hPercent: 8.21, liquidityUsd: null },
  { id: "drift-protocol", symbol: "DRIFT", name: "Drift", image: "https://assets.coingecko.com/coins/images/37509/small/drift.png", priceUsd: 1.12, marketCapUsd: 130_000_000, fdvUsd: 1_120_000_000, volume24hUsd: 12_000_000, change24hPercent: -1.18, liquidityUsd: null },
];

export function getMockTokens(limit = 50): TokenAsset[] {
  return MOCK.slice(0, limit).map((t) => ({ ...t, source: "mock" as const }));
}
