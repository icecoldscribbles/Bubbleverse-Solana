import { MockProvider } from "./mock.js";
import { OrbisProvider } from "./orbis.js";
import type { NFTProvider } from "./types.js";

export type DataSource = "orbis" | "mock";

let _provider: NFTProvider | null = null;
let _source: DataSource = "mock";

export function createProvider(): { provider: NFTProvider; source: DataSource } {
  if (_provider) return { provider: _provider, source: _source };

  const orbisKey = process.env.ORBIS_API_KEY;

  if (orbisKey) {
    _provider = new OrbisProvider(orbisKey);
    _source   = "orbis";
  } else {
    _provider = new MockProvider();
    _source   = "mock";
  }

  return { provider: _provider, source: _source };
}

export { MockProvider }  from "./mock.js";
export { OrbisProvider } from "./orbis.js";
export type { NFTCollection, NFTProvider } from "./types.js";
