import { Router, type IRouter } from "express";
import { createProvider, MagicEdenProvider } from "../lib/providers/index.js";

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

// ── Magic Eden outbound redirect ───────────────────────────────────────────────
router.get("/out/magiceden", (req, res) => {
  const slug = String(req.query.collection || "");
  if (!slug) { res.redirect("https://magiceden.io"); return; }
  req.log.info({ slug }, "Magic Eden outbound click");
  res.redirect(`https://magiceden.io/marketplace/${slug}`);
});

export default router;
