import { Router, type IRouter } from "express";
import { createProvider } from "../lib/providers/index.js";
import { MockProvider } from "../lib/providers/mock.js";
import { OrbisProvider, fetchWalletAssets, getCachedCollections } from "../lib/providers/orbis.js";
import type { NFTCollection } from "../lib/providers/types.js";

const router: IRouter = Router();

// ── Trending collections ───────────────────────────────────────────────────────
router.get("/collections/trending", async (req, res) => {
  const { provider, source } = createProvider();
  const limit  = Math.min(Number(req.query.limit)  || 100, 200);
  const sortBy = String(req.query.sortBy || "volume24h");

  try {
    const collections = await provider.getTrendingCollections({ limit, sortBy });
    res.json({ collections, source });
  } catch (err) {
    req.log.warn({ err }, "Live provider failed, falling back to mock");
    const mock = new MockProvider();
    const collections = await mock.getTrendingCollections({ limit, sortBy });
    res.json({ collections, source: "mock" });
  }
});

// ── Search ────────────────────────────────────────────────────────────────────
router.get("/collections/search", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) {
    res.json({ collections: [], source: "mock" });
    return;
  }

  const { provider, source } = createProvider();
  try {
    const collections = await provider.searchCollections(q);
    res.json({ collections, source });
  } catch {
    req.log.warn("Live search failed, falling back to mock");
    const mock = new MockProvider();
    const collections = await mock.searchCollections(q);
    res.json({ collections, source: "mock" });
  }
});

// ── Single collection ─────────────────────────────────────────────────────────
router.get("/collections/:slug", async (req, res) => {
  const { slug } = req.params;
  const { provider, source } = createProvider();

  try {
    const collection = await provider.getCollection(slug);
    if (!collection) {
      res.status(404).json({ error: "Collection not found" });
      return;
    }
    res.json({ collection, source });
  } catch {
    req.log.warn("Live getCollection failed, falling back to mock");
    const mock = new MockProvider();
    const collection = await mock.getCollection(slug);
    if (!collection) {
      res.status(404).json({ error: "Collection not found" });
      return;
    }
    res.json({ collection, source: "mock" });
  }
});

// ── Data source status ────────────────────────────────────────────────────────
router.get("/status/data-source", (_req, res) => {
  const { source } = createProvider();
  const apiKeyPresent = !!process.env.ORBIS_API_KEY;
  res.json({ source, apiKeyPresent });
});

// ── DAS asset types (shared between Helius and Orbis RPC proxy) ───────────────
interface HeliusAsset {
  id: string;
  content?: {
    metadata?: {
      name?: string;
      symbol?: string;
      description?: string;
      collection?: { name?: string; family?: string };
    };
    links?: { image?: string };
    json_uri?: string;
  };
  grouping?: Array<{
    group_key: string;
    group_value: string;
    collection_metadata?: { name?: string; symbol?: string; image?: string };
  }>;
  compression?: { compressed?: boolean };
  ownership?: { owner?: string };
  burnt?: boolean;
}

interface WalletNft {
  mint: string;
  name: string;
  image: string | null;
  collectionName: string | null;
  collectionAddress: string | null;
  symbol: string | null;
  owner: string;
  compressed: boolean;
  marketplaceUrl: string | null;
}

interface PortfolioCollection {
  collectionName: string;
  collectionAddress: string | null;
  symbol: string | null;
  image: string | null;
  ownedCount: number;
  nfts: WalletNft[];
  floorPriceSol: number | null;
  floorChange24hPercent: number | null;
  volume24hSol: number | null;
  marketplaceUrl: string | null;
  dataSources: { wallet: "orbis_rpc" | "helius"; market: "orbis" | "none" };
}

function normalizeAsset(item: HeliusAsset, walletAddr: string): WalletNft | null {
  if (item.burnt) return null;
  const meta = item.content?.metadata;
  const name = meta?.name || `NFT ${item.id.slice(0, 6)}`;
  const image = item.content?.links?.image ?? null;

  const collGrouping = (item.grouping ?? []).find((g) => g.group_key === "collection");
  const collectionAddress = collGrouping?.group_value ?? null;
  const collectionName =
    collGrouping?.collection_metadata?.name ??
    meta?.collection?.name ??
    null;
  const symbol =
    collGrouping?.collection_metadata?.symbol ??
    meta?.symbol ??
    null;

  // Outbound marketplace link always points to Magic Eden (buy link only)
  const meUrl = collectionAddress
    ? `https://magiceden.io/marketplace/${collectionAddress}`
    : null;

  return {
    mint: item.id,
    name,
    image,
    collectionName,
    collectionAddress,
    symbol,
    owner: item.ownership?.owner ?? walletAddr,
    compressed: item.compression?.compressed ?? false,
    marketplaceUrl: meUrl,
  };
}

function groupNfts(nfts: WalletNft[]): Map<string, WalletNft[]> {
  const groups = new Map<string, WalletNft[]>();
  for (const nft of nfts) {
    const key = nft.collectionAddress ?? nft.collectionName ?? `unknown:${nft.mint.slice(0, 8)}`;
    const arr = groups.get(key) ?? [];
    arr.push(nft);
    groups.set(key, arr);
  }
  return groups;
}

// ── Wallet NFTs endpoint ──────────────────────────────────────────────────────
// Primary: Orbis Helius-proxy (same ORBIS_API_KEY, no separate HELIUS_API_KEY needed)
// Fallback: direct Helius (HELIUS_API_KEY) if no Orbis key configured
router.get("/wallet-nfts", async (req, res) => {
  const wallet = String(req.query.wallet || "").trim();
  if (!wallet || wallet.length < 32) {
    res.status(400).json({ error: "Invalid wallet address" });
    return;
  }

  const orbisKey  = process.env.ORBIS_API_KEY;
  const heliusKey = process.env.HELIUS_API_KEY;

  if (!orbisKey && !heliusKey) {
    req.log.info("No API key configured for wallet NFT lookup");
    res.json({ collections: [], source: "none", total: 0 });
    return;
  }

  try {
    let rawItems: HeliusAsset[];
    let walletSource: "orbis_rpc" | "helius";

    if (orbisKey) {
      // Use Orbis Helius-proxy — same API key, no extra secret needed
      req.log.info({ wallet }, "Fetching wallet NFTs via Orbis RPC proxy");
      rawItems     = (await fetchWalletAssets(orbisKey, wallet)) as HeliusAsset[];
      walletSource = "orbis_rpc";
    } else {
      // Fall back to direct Helius
      req.log.info({ wallet }, "Fetching wallet NFTs via direct Helius");
      const heliusRes = await fetch(
        `https://mainnet.helius-rpc.com/?api-key=${heliusKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            method: "getAssetsByOwner",
            params: {
              ownerAddress: wallet,
              page: 1,
              limit: 1000,
              displayOptions: {
                showCollectionMetadata: true,
                showFungible: false,
                showNativeBalance: false,
              },
            },
          }),
          signal: AbortSignal.timeout(20_000),
        }
      );
      if (!heliusRes.ok) {
        req.log.warn({ status: heliusRes.status }, "Helius request failed");
        res.json({ collections: [], source: "error", total: 0 });
        return;
      }
      const heliusData = (await heliusRes.json()) as {
        result?: { items?: HeliusAsset[] };
      };
      rawItems     = heliusData.result?.items ?? [];
      walletSource = "helius";
    }

    req.log.info({ wallet, nftCount: rawItems.length }, "Raw NFTs fetched");

    const nfts: WalletNft[] = [];
    for (const item of rawItems) {
      const nft = normalizeAsset(item, wallet);
      if (nft) nfts.push(nft);
    }

    // Group by collection
    const grouped = groupNfts(nfts);

    // Load Orbis market data from in-memory cache for floor price cross-reference
    let marketData: NFTCollection[] = [];
    try {
      const { provider } = createProvider();
      if (provider instanceof OrbisProvider) {
        marketData = await provider.getTrendingCollections({ limit: 200 });
      } else {
        marketData = getCachedCollections();
      }
    } catch { /* market data optional */ }

    req.log.info({ marketCollections: marketData.length }, "Orbis market data loaded for cross-reference");

    // Build lookup maps by collectionAddress, symbol, name
    const marketByAddress = new Map<string, NFTCollection>();
    const marketBySymbol  = new Map<string, NFTCollection>();
    const marketByName    = new Map<string, NFTCollection>();
    for (const mc of marketData) {
      if (mc.symbol) marketByAddress.set(mc.symbol.toLowerCase(), mc);
      if (mc.symbol) marketBySymbol.set(mc.symbol.toLowerCase(), mc);
      marketByName.set(mc.name.toLowerCase(), mc);
    }

    // Build portfolio collections
    const portfolioCollections: PortfolioCollection[] = [];
    for (const [, groupNftList] of grouped) {
      const first     = groupNftList[0];
      const colName   = first.collectionName ?? "Unknown Collection";
      const colSymbol = first.symbol;
      const colAddr   = first.collectionAddress;

      // Cross-reference with Orbis market data
      let market: NFTCollection | undefined;
      if (colAddr)   market = marketByAddress.get(colAddr.toLowerCase());
      if (!market && colSymbol) market = marketBySymbol.get(colSymbol.toLowerCase());
      if (!market)   market = marketByName.get(colName.toLowerCase());

      const image =
        market?.image ??
        first.image ??
        groupNftList.find((n) => n.image)?.image ??
        null;

      // Outbound link: prefer Orbis marketplace page, then Magic Eden
      const orbisUrl  = market?.marketplaceUrl ?? null;
      const meUrl     = first.marketplaceUrl ?? null;
      const marketUrl = orbisUrl ?? meUrl;

      portfolioCollections.push({
        collectionName:        colName,
        collectionAddress:     colAddr,
        symbol:                colSymbol,
        image,
        ownedCount:            groupNftList.length,
        nfts:                  groupNftList,
        floorPriceSol:         market?.floorPrice ?? null,
        floorChange24hPercent: market?.floorChange24h ?? null,
        volume24hSol:          market?.volume24h ?? null,
        marketplaceUrl:        marketUrl,
        dataSources:           { wallet: walletSource, market: market ? "orbis" : "none" },
      });
    }

    // Sort by estimated value (ownedCount × floorPrice desc, then ownedCount desc)
    portfolioCollections.sort((a, b) => {
      const av = a.ownedCount * (a.floorPriceSol ?? 0);
      const bv = b.ownedCount * (b.floorPriceSol ?? 0);
      if (bv !== av) return bv - av;
      return b.ownedCount - a.ownedCount;
    });

    req.log.info({ wallet, collections: portfolioCollections.length, total: nfts.length }, "Wallet NFTs grouped");
    res.json({ collections: portfolioCollections, source: walletSource, total: nfts.length });
  } catch (err) {
    req.log.warn({ err }, "Wallet NFT fetch failed");
    res.json({ collections: [], source: "error", total: 0 });
  }
});

// ── Legacy wallet holdings (kept for backward compat) ─────────────────────────
router.get("/wallet/:address/holdings", async (req, res) => {
  const { address } = req.params;
  if (!address || address.length < 32) {
    res.status(400).json({ error: "Invalid wallet address" });
    return;
  }
  res.json({ collections: [], source: "none" });
});

// ── Magic Eden redirect (outbound buy link only — not a data source) ───────────
router.get("/out/magiceden", (req, res) => {
  const slug = String(req.query.collection || "");
  if (!slug) {
    res.redirect("https://magiceden.io");
    return;
  }
  req.log.info({ slug }, "Magic Eden outbound click");
  res.redirect(`https://magiceden.io/marketplace/${slug}`);
});

export default router;
