// Orbis API temporarily disabled until API key is provided.
// Priority: Orbis (if ORBIS_API_KEY set) → Magic Eden (default, no key needed) → Mock
import { MockProvider }      from "./mock.js";
import { MagicEdenProvider } from "./magiceden.js";
import { OrbisProvider }     from "./orbis.js";
import type { NFTProvider }  from "./types.js";

export type DataSource = "magiceden" | "orbis" | "mock";

let _provider: NFTProvider | null = null;
let _source:   DataSource         = "mock";

export function createProvider(): { provider: NFTProvider; source: DataSource } {
  if (_provider) return { provider: _provider, source: _source };

  const orbisKey = process.env.ORBIS_API_KEY;

  if (orbisKey) {
    // Orbis enabled — API key is present
    _provider = new OrbisProvider(orbisKey);
    _source   = "orbis";
  } else {
    // Default: Magic Eden public API (no key required)
    _provider = new MagicEdenProvider();
    _source   = "magiceden";
  }

  return { provider: _provider, source: _source };
}

export { MockProvider }      from "./mock.js";
export { MagicEdenProvider } from "./magiceden.js";
export { OrbisProvider }     from "./orbis.js";
export type { NFTCollection, NFTProvider } from "./types.js";
