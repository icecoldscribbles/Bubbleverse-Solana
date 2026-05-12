import { Router, type IRouter } from "express";
import { createProvider, MagicEdenProvider } from "../lib/providers/index.js";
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
    req.log.warn({ err }, `Provider (${source}) failed — trying Magic Eden fallback`);
    // Fall back to Magic Eden so the app never goes dark on intermittent errors
    if (source !== "magiceden") {
      try {
        const me = new MagicEdenProvider();
        const collections = await me.getTrendingCollections({ limit, sortBy });
        res.json({ collections, source: "magiceden" });
        return;
      } catch (err2) {
        req.log.warn({ err: err2 }, "Magic Eden fallback also failed — returning unavailable");
      }
    }
    res.json({ collections: [], source: "unavailable" });
  }
});

// ── Search ────────────────────────────────────────────────────────────────────
router.get("/collections/search", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) {
    res.json({ collections: [], source: "empty" });
    return;
  }

  const { provider, source } = createProvider();
  try {
    const collections = await provider.searchCollections(q);
    res.json({ collections, source });
  } catch (err) {
    req.log.warn({ err }, `Search (${source}) failed — returning unavailable`);
    res.json({ collections: [], source: "unavailable" });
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
  } catch (err) {
    req.log.warn({ err }, `getCollection (${source}) failed`);
    res.status(503).json({ error: "Market data temporarily unavailable" });
  }
});

// ── Data source status ─────────────────────────────────────────────────────────
router.get("/status/data-source", (_req, res) => {
  const { source } = createProvider();
  const tensorKeyPresent = !!(
    process.env.TENSOR_API_KEY ??
    process.env.VITE_TENSOR_API_KEY ??
    process.env.NEXT_PUBLIC_TENSOR_API_KEY
  );
  res.json({
    source,
    tensorKeyPresent,
    coingeckoKeyPresent: !!process.env.COINGECKO_API_KEY,
    orbisKeyPresent:     !!process.env.ORBIS_API_KEY,
  });
});

// ── DAS asset types (Helius) ──────────────────────────────────────────────────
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
  mint:              string;
  name:              string;
  image:             string | null;
  collectionName:    string | null;
  collectionAddress: string | null;
  symbol:            string | null;
  owner:             string;
  compressed:        boolean;
  marketplaceUrl:    string | null;
}

type MarketSource = "tensor" | "coingecko" | "magiceden" | "orbis" | "none";

interface PortfolioCollection {
  collectionName:        string;
  collectionAddress:     string | null;
  symbol:                string | null;
  image:                 string | null;
  ownedCount:            number;
  nfts:                  WalletNft[];
  floorPriceSol:         number | null;
  floorChange24hPercent: number | null;
  volume24hSol:          number | null;
  marketplaceUrl:        string | null;
  dataSources: { wallet: "helius"; market: MarketSource };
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
router.get("/wallet-nfts", async (req, res) => {
  const wallet = String(req.query.wallet || "").trim();
  if (!wallet || wallet.length < 32) {
    res.status(400).json({ error: "Invalid wallet address" });
    return;
  }

  const heliusKey = process.env.HELIUS_API_KEY ?? process.env.NEXT_PUBLIC_HELIUS_API_KEY;

  if (!heliusKey) {
    req.log.info("No HELIUS_API_KEY configured for wallet NFT lookup");
    res.json({ collections: [], source: "none", total: 0 });
    return;
  }

  try {
    req.log.info({ wallet }, "Fetching wallet NFTs via Helius DAS");
    const heliusRes = await fetch(
      `https://mainnet.helius-rpc.com/?api-key=${heliusKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: "bubbleverse-wallet-nfts",
          method: "getAssetsByOwner",
          params: {
            ownerAddress: wallet,
            page: 1,
            limit: 1000,
            displayOptions: {
              showCollectionMetadata:    true,
              showFungible:              false,
              showNativeBalance:         false,
              showUnverifiedCollections: true,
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
    const rawItems: HeliusAsset[] = heliusData.result?.items ?? [];
    req.log.info({ wallet, nftCount: rawItems.length }, "Raw NFTs fetched");

    const nfts: WalletNft[] = [];
    for (const item of rawItems) {
      const nft = normalizeAsset(item, wallet);
      if (nft) nfts.push(nft);
    }

    const grouped = groupNfts(nfts);

    // Cross-reference with active market provider for floor / change / volume
    let marketData: NFTCollection[] = [];
    let marketSource: MarketSource = "none";
    try {
      const { provider, source } = createProvider();
      marketData   = await provider.getTrendingCollections({ limit: 200 });
      marketSource = source as MarketSource;
    } catch { /* market data optional */ }

    req.log.info({ marketCollections: marketData.length, marketSource }, "Market data loaded");

    // Build lookup maps — prefer collectionAddress match, then symbol, then name
    const marketByAddr   = new Map<string, NFTCollection>();
    const marketBySymbol = new Map<string, NFTCollection>();
    const marketByName   = new Map<string, NFTCollection>();
    for (const mc of marketData) {
      if (mc.collectionAddress) marketByAddr.set(mc.collectionAddress.toLowerCase(), mc);
      if (mc.symbol)            marketBySymbol.set(mc.symbol.toLowerCase(), mc);
      marketByName.set(mc.name.toLowerCase(), mc);
    }

    const portfolioCollections: PortfolioCollection[] = [];
    for (const [, groupNftList] of grouped) {
      const first     = groupNftList[0];
      const colName   = first.collectionName ?? "Unknown Collection";
      const colSymbol = first.symbol;
      const colAddr   = first.collectionAddress;

      let market: NFTCollection | undefined;
      if (colAddr)   market = marketByAddr.get(colAddr.toLowerCase());
      if (!market && colSymbol) market = marketBySymbol.get(colSymbol.toLowerCase());
      if (!market)   market = marketByName.get(colName.toLowerCase());

      const image = market?.image ?? first.image ?? groupNftList.find((n) => n.image)?.image ?? null;
      const marketUrl = market?.marketplaceUrl ?? first.marketplaceUrl ?? null;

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
        dataSources:           { wallet: "helius", market: market ? marketSource : "none" },
      });
    }

    portfolioCollections.sort((a, b) => {
      const av = a.ownedCount * (a.floorPriceSol ?? 0);
      const bv = b.ownedCount * (b.floorPriceSol ?? 0);
      if (bv !== av) return bv - av;
      return b.ownedCount - a.ownedCount;
    });

    req.log.info({ wallet, collections: portfolioCollections.length, total: nfts.length }, "Wallet NFTs grouped");
    res.json({ collections: portfolioCollections, source: "helius", total: nfts.length });
  } catch (err) {
    req.log.warn({ err }, "Wallet NFT fetch failed");
    res.json({ collections: [], source: "error", total: 0 });
  }
});

// ── Legacy wallet holdings ─────────────────────────────────────────────────────
router.get("/wallet/:address/holdings", async (req, res) => {
  const { address } = req.params;
  if (!address || address.length < 32) {
    res.status(400).json({ error: "Invalid wallet address" });
    return;
  }
  res.json({ collections: [], source: "none" });
});

// ── Magic Eden outbound redirect ───────────────────────────────────────────────
router.get("/out/magiceden", (req, res) => {
  const slug = String(req.query.collection || "");
  if (!slug) { res.redirect("https://magiceden.io"); return; }
  req.log.info({ slug }, "Magic Eden outbound click");
  res.redirect(`https://magiceden.io/marketplace/${slug}`);
});

export default router;
