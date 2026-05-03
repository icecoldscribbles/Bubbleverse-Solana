import type { NFTCollection, NFTProvider } from "./types.js";
import { logger } from "../logger.js";

const OPENSEA_API_BASE = "https://api.opensea.io/api/v2";

function normalizeOpenSeaCollection(raw: Record<string, unknown>): NFTCollection {
  const slug = (raw.collection as string) ?? (raw.slug as string) ?? String(raw.name ?? "unknown").toLowerCase().replace(/\s+/g, "-");

  const image =
    (raw.image_url as string | null) ??
    (raw.imageUrl as string | null) ??
    (raw.image as string | null) ??
    (raw.logo as string | null) ??
    ((raw as Record<string, Record<string, unknown>>).collection?.image_url as string | null) ??
    null;

  const banner =
    (raw.banner_image_url as string | null) ??
    (raw.bannerImageUrl as string | null) ??
    (raw.banner as string | null) ??
    null;

  const stats = (raw.stats as Record<string, unknown>) ?? {};
  const floorPriceObj = (raw.floor_price as Record<string, unknown>) ?? {};

  const floorPrice =
    (floorPriceObj.value as number | null) ??
    (stats.floor_price as number | null) ??
    (raw.floor_price as number | null) ??
    null;

  const volume24h =
    (stats.one_day_volume as number | null) ??
    (raw.total_volume as number | null) ??
    null;

  const sales24h = (stats.one_day_sales as number | null) ?? null;

  const marketplaceUrl = `https://opensea.io/collection/${slug}`;

  return {
    id: slug,
    name: (raw.name as string) ?? slug,
    slug,
    chain: "ethereum",
    image,
    banner,
    description: (raw.description as string | null) ?? null,
    floorPrice,
    floorCurrency: floorPrice != null ? "ETH" : null,
    floorChange24h: null,
    volume24h,
    volume7d: null,
    volume30d: null,
    sales24h,
    listedCount: (stats.listed_count as number | null) ?? null,
    totalSupply: (raw.total_supply as number | null) ?? null,
    holders: (stats.num_owners as number | null) ?? null,
    marketCapEstimate: floorPrice && (raw.total_supply as number | null) ? floorPrice * (raw.total_supply as number) : null,
    verified: (raw.safelist_request_status as string) === "verified",
    marketplaceUrl,
    marketplaces: { openSea: marketplaceUrl },
    bubbleScore: null,
  };
}

export class OpenSeaProvider implements NFTProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async fetch<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${OPENSEA_API_BASE}${path}`);
    if (params) {
      for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    }
    const res = await globalThis.fetch(url.toString(), {
      headers: {
        "X-API-KEY": this.apiKey,
        "Accept": "application/json",
      },
    });
    if (!res.ok) {
      throw new Error(`OpenSea API error: ${res.status} ${res.statusText}`);
    }
    return res.json() as Promise<T>;
  }

  async getTrendingCollections(params?: { limit?: number; sortBy?: string }): Promise<NFTCollection[]> {
    const limit = params?.limit ?? 20;
    try {
      const data = await this.fetch<{ collections: Record<string, unknown>[] }>("/collections", {
        chain: "ethereum",
        limit: String(limit),
        order_by: "seven_day_volume",
      });
      return (data.collections ?? []).map(normalizeOpenSeaCollection);
    } catch (err) {
      logger.error({ err }, "OpenSea getTrendingCollections failed");
      throw err;
    }
  }

  async searchCollections(query: string): Promise<NFTCollection[]> {
    try {
      const data = await this.fetch<{ collections: Record<string, unknown>[] }>("/collections", {
        chain: "ethereum",
        limit: "20",
      });
      const q = query.toLowerCase();
      return (data.collections ?? [])
        .map(normalizeOpenSeaCollection)
        .filter(c => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q));
    } catch (err) {
      logger.error({ err }, "OpenSea searchCollections failed");
      throw err;
    }
  }

  async getCollection(slug: string): Promise<NFTCollection | null> {
    try {
      const data = await this.fetch<Record<string, unknown>>(`/collections/${slug}`);
      return normalizeOpenSeaCollection(data);
    } catch (err) {
      logger.error({ err }, "OpenSea getCollection failed");
      return null;
    }
  }
}
