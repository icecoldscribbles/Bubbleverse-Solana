import { Router, type IRouter } from "express";
import { isValidSolanaAddress } from "../lib/solana.js";
import { fetchWalletCollections } from "../lib/providers/helius.js";
import { createProvider, MagicEdenProvider } from "../lib/providers/index.js";
import type { NFTCollection } from "../lib/providers/types.js";

const router: IRouter = Router();

// Server-only secret — never the VITE_/NEXT_PUBLIC_ browser-exposed variants.
function heliusKey(): string | undefined {
  return process.env.HELIUS_API_KEY;
}

// Build a name → market-collection lookup so we can enrich wallet NFTs with
// real floor price / 24h change when the collection is also on the market.
async function buildMarketIndex(): Promise<Map<string, NFTCollection>> {
  const index = new Map<string, NFTCollection>();
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  try {
    const { provider } = createProvider();
    let list: NFTCollection[] = [];
    try {
      list = await provider.getTrendingCollections({ limit: 200 });
    } catch {
      list = await new MagicEdenProvider().getTrendingCollections({ limit: 200 });
    }
    for (const c of list) {
      if (c.name) index.set(norm(c.name), c);
      if (c.collectionAddress) index.set(c.collectionAddress, c);
    }
  } catch {
    // Enrichment is best-effort; an empty index just means no floor/change data.
  }
  return index;
}

// ── GET /api/wallet-nfts?wallet=<address> ───────────────────────────────────
router.get("/wallet-nfts", async (req, res) => {
  const wallet = String(req.query.wallet || "").trim();

  if (!wallet) {
    res.status(400).json({ collections: [], source: "invalid", total: 0, error: "Missing wallet address" });
    return;
  }
  if (!isValidSolanaAddress(wallet)) {
    res.status(400).json({ collections: [], source: "invalid", total: 0, error: "Invalid Solana wallet address" });
    return;
  }

  const key = heliusKey();
  if (!key) {
    res.status(200).json({
      collections: [],
      source: "no-key",
      total: 0,
      error: "Wallet lookup is not configured. Add a HELIUS_API_KEY to enable it.",
    });
    return;
  }

  try {
    const [{ groups, total }, marketIndex] = await Promise.all([
      fetchWalletCollections(wallet, key),
      buildMarketIndex(),
    ]);

    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

    const collections: NFTCollection[] = groups.map((g) => {
      const market =
        (g.collectionAddress ? marketIndex.get(g.collectionAddress) : undefined) ??
        marketIndex.get(norm(g.collectionName));

      const meUrl = market?.marketplaceUrl ?? "https://magiceden.io";
      const slug = market?.slug ?? g.collectionAddress ?? (norm(g.collectionName) || g.collectionName);

      return {
        id:                 g.collectionAddress ?? slug,
        name:               g.collectionName,
        slug,
        symbol:             market?.symbol ?? null,
        collectionAddress:  g.collectionAddress,
        chain:              "solana",
        image:              g.image ?? market?.image ?? null,
        banner:             null,
        description:        null,
        floorPrice:         market?.floorPrice ?? null,
        floorCurrency:      "SOL",
        floorChange1h:      market?.floorChange1h ?? null,
        floorChange24h:     market?.floorChange24h ?? null,
        floorChange7d:      market?.floorChange7d ?? null,
        floorChange30d:     market?.floorChange30d ?? null,
        volume24h:          market?.volume24h ?? null,
        volume7d:           null,
        volume30d:          null,
        sales24h:           null,
        listedCount:        market?.listedCount ?? null,
        totalSupply:        null,
        holders:            null,
        marketCapEstimate:  null,
        verified:           market?.verified ?? false,
        marketplaceUrl:     meUrl,
        marketplaces:       { magicEden: meUrl },
        bubbleScore:        null,
        topOffer:           market?.topOffer ?? null,
        ownedNftCount:      g.ownedNftCount,
        dataSource:         "helius",
      };
    });

    res.json({ collections, source: "helius", total });
  } catch (err) {
    req.log.warn({ err }, "Wallet NFT lookup (helius) failed");
    res.status(502).json({
      collections: [],
      source: "error",
      total: 0,
      error: "Could not load this wallet's NFTs. Please try again.",
    });
  }
});

export default router;
