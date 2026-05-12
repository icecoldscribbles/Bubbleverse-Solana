// Provider selection — priority order:
//   1. Tensor      (if TENSOR_API_KEY set)          — best quality: real 24h change, real 24h volume, top offer
//   2. CoinGecko   (if COINGECKO_API_KEY set)        — good quality: real 24h change + volume for Solana
//   3. Orbis       (if ORBIS_API_KEY set)            — legacy premium provider
//   4. Magic Eden  (no key required, always present) — real floor + listed; 24h change proxy
//
// Mock is NOT used as an automatic fallback. If all live providers fail, routes
// return { collections: [], source: "unavailable" } so the UI shows the correct message.

import { TensorProvider    } from "./tensor.js";
import { CoinGeckoProvider } from "./coingecko.js";
import { MagicEdenProvider } from "./magiceden.js";
import { OrbisProvider     } from "./orbis.js";
import type { NFTProvider  } from "./types.js";

export type DataSource = "tensor" | "coingecko" | "orbis" | "magiceden" | "mock" | "unavailable";

let _provider: NFTProvider | null = null;
let _source:   DataSource         = "magiceden";

export function createProvider(): { provider: NFTProvider; source: DataSource } {
  if (_provider) return { provider: _provider, source: _source };

  // Accept all three common env-var names for the Tensor key
  const tensorKey =
    process.env.TENSOR_API_KEY ??
    process.env.VITE_TENSOR_API_KEY ??
    process.env.NEXT_PUBLIC_TENSOR_API_KEY;
  const cgKey    = process.env.COINGECKO_API_KEY;
  const orbisKey = process.env.ORBIS_API_KEY;

  if (tensorKey) {
    _provider = new TensorProvider(tensorKey);
    _source   = "tensor";
  } else if (cgKey) {
    _provider = new CoinGeckoProvider(cgKey);
    _source   = "coingecko";
  } else if (orbisKey) {
    _provider = new OrbisProvider(orbisKey);
    _source   = "orbis";
  } else {
    _provider = new MagicEdenProvider();
    _source   = "magiceden";
  }

  return { provider: _provider, source: _source };
}

export { TensorProvider    } from "./tensor.js";
export { CoinGeckoProvider } from "./coingecko.js";
export { MockProvider      } from "./mock.js";
export { MagicEdenProvider } from "./magiceden.js";
export { OrbisProvider     } from "./orbis.js";
export type { NFTCollection, NFTProvider } from "./types.js";
