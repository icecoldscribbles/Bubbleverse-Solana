import { MockProvider } from "./mock.js";
import { OpenSeaProvider } from "./opensea.js";
import type { NFTProvider } from "./types.js";

export type DataSource = "opensea" | "mock";

export function createProvider(): { provider: NFTProvider; source: DataSource } {
  const apiKey = process.env.OPENSEA_API_KEY;
  if (apiKey) {
    return { provider: new OpenSeaProvider(apiKey), source: "opensea" };
  }
  return { provider: new MockProvider(), source: "mock" };
}

export { MockProvider } from "./mock.js";
export { OpenSeaProvider } from "./opensea.js";
export type { NFTCollection, NFTProvider } from "./types.js";
