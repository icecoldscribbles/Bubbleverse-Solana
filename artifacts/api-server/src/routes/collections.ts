import { Router, type IRouter } from "express";
import { createProvider } from "../lib/providers/index.js";
import { MagicEdenProvider } from "../lib/providers/magiceden.js";
import { MockProvider } from "../lib/providers/mock.js";

const router: IRouter = Router();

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

router.get("/status/data-source", (_req, res) => {
  const { source } = createProvider();
  const apiKeyPresent = !!process.env.MAGIC_EDEN_API_KEY;
  res.json({ source, apiKeyPresent });
});

router.get("/wallet/:address/holdings", async (req, res) => {
  const { address } = req.params;
  if (!address || address.length < 32) {
    res.status(400).json({ error: "Invalid wallet address" });
    return;
  }

  const { provider } = createProvider();
  try {
    if (provider instanceof MagicEdenProvider) {
      const collections = await provider.fetchWalletCollections(address);
      res.json({ collections, source: "helius" });
    } else {
      res.json({ collections: [], source: "none" });
    }
  } catch (err) {
    req.log.warn({ err }, "Wallet holdings fetch failed");
    res.json({ collections: [], source: "error" });
  }
});

router.get("/out/magiceden", async (req, res) => {
  const slug = String(req.query.collection || "");
  if (!slug) {
    res.redirect("https://magiceden.io");
    return;
  }
  req.log.info({ slug }, "Magic Eden outbound click");
  res.redirect(`https://magiceden.io/marketplace/${slug}`);
});

export default router;
