// Provider selection — priority order (NFT-only):
//   1. Orbis       (if ORBIS_API_KEY set)            — primary premium provider
//   2. Magic Eden  (no key required, always present) — fallback: real floor + listed; 24h change proxy
//
// Mock is NOT used as an automatic fallback. If all live providers fail, routes
// return { collections: [], source: "unavailable" } so the UI shows the correct message.

import { MagicEdenProvider } from "./magiceden.js";
import { OrbisProvider     } from "./orbis.js";
import type { NFTProvider  } from "./types.js";

export type DataSource = "orbis" | "magiceden" | "helius" | "mock" | "unavailable";

let _provider: NFTProvider | null = null;
let _source:   DataSource         = "magiceden";

export function createProvider(): { provider: NFTProvider; source: DataSource } {
  if (_provider) return { provider: _provider, source: _source };

  const orbisKey = process.env.ORBIS_API_KEY;

  if (orbisKey) {
    _provider = new OrbisProvider(orbisKey);
    _source   = "orbis";
  } else {
    _provider = new MagicEdenProvider();
    _source   = "magiceden";
  }

  return { provider: _provider, source: _source };
}

export { MockProvider      } from "./mock.js";
export { MagicEdenProvider } from "./magiceden.js";
export { OrbisProvider     } from "./orbis.js";
export type { NFTCollection, NFTProvider } from "./types.js";
