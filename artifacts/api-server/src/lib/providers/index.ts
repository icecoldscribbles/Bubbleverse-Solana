import { MockProvider } from "./mock.js";
import { MagicEdenProvider } from "./magiceden.js";
import type { NFTProvider } from "./types.js";

export type DataSource = "magiceden" | "mock";

let _provider: NFTProvider | null = null;
let _source: DataSource = "mock";

export function createProvider(): { provider: NFTProvider; source: DataSource } {
  if (_provider) return { provider: _provider, source: _source };

  const meMeKey = process.env.MAGIC_EDEN_API_KEY;

  if (meMeKey || process.env.USE_MAGIC_EDEN !== "false") {
    _provider = new MagicEdenProvider();
    _source = "magiceden";
  } else {
    _provider = new MockProvider();
    _source = "mock";
  }

  return { provider: _provider, source: _source };
}

export { MockProvider } from "./mock.js";
export { MagicEdenProvider } from "./magiceden.js";
export type { NFTCollection, NFTProvider } from "./types.js";
