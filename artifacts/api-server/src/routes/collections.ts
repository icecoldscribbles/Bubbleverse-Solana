import { Router, type IRouter } from "express";
import { createProvider } from "../lib/providers/index.js";
import { MockProvider } from "../lib/providers/mock.js";

const router: IRouter = Router();

router.get("/collections/trending", async (req, res) => {
  const { provider, source } = createProvider();
  const limit = Number(req.query.limit) || 20;
  const sortBy = String(req.query.sortBy || "volume24h");
  const timeframe = String(req.query.timeframe || "24h");

  try {
    const collections = await provider.getTrendingCollections({ limit, sortBy, timeframe: timeframe as never });
    res.json({ collections, source });
  } catch {
    req.log.warn("Live provider failed, falling back to mock");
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
  const apiKeyPresent = !!(process.env.OPENSEA_API_KEY || process.env.RESERVOIR_API_KEY);
  res.json({ source, apiKeyPresent });
});

router.get("/out/opensea", async (req, res) => {
  const slug = String(req.query.collection || "");
  if (!slug) {
    res.redirect("https://opensea.io");
    return;
  }

  req.log.info({ slug }, "OpenSea outbound click");

  const { provider } = createProvider();
  try {
    const collection = await provider.getCollection(slug);
    const url = collection?.marketplaces?.openSea ?? `https://opensea.io/collection/${slug}`;
    res.redirect(url);
  } catch {
    res.redirect(`https://opensea.io/collection/${slug}`);
  }
});

export default router;
