import { MockProvider } from "./mock.js";
import { OpenSeaProvider } from "./opensea.js";
import { ReservoirProvider } from "./reservoir.js";
import { CoinGeckoProvider } from "./coingecko.js";
import type { NFTProvider } from "./types.js";

export type DataSource = "opensea" | "reservoir" | "coingecko" | "mock";

// Singleton — avoids re-creating the provider (and re-triggering warmup) on every request
let _provider: NFTProvider | null = null;
let _source: DataSource = "mock";

export function createProvider(): { provider: NFTProvider; source: DataSource } {
  if (_provider) return { provider: _provider, source: _source };

  const openSeaKey = process.env.OPENSEA_API_KEY;
  const reservoirKey = process.env.RESERVOIR_API_KEY;

  if (openSeaKey) {
    _provider = new OpenSeaProvider(openSeaKey);
    _source = "opensea";
  } else if (reservoirKey) {
    _provider = new ReservoirProvider(reservoirKey);
    _source = "reservoir";
  } else {
    // CoinGecko: free public API, warms up in background on first call
    _provider = new CoinGeckoProvider();
    _source = "coingecko";
  }

  return { provider: _provider, source: _source };
}

export { MockProvider } from "./mock.js";
export { OpenSeaProvider } from "./opensea.js";
export { ReservoirProvider } from "./reservoir.js";
export { CoinGeckoProvider } from "./coingecko.js";
export type { NFTCollection, NFTProvider } from "./types.js";
