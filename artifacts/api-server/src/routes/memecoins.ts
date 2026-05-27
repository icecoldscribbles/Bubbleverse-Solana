import { Router, type IRouter } from "express";
import { fetchMemeCoins } from "../lib/providers/memecoins-dexscreener.js";
import { getMockMemeCoins } from "../lib/providers/memecoins-mock.js";
import type { MemeCoin } from "../lib/providers/memecoins-types.js";

const router: IRouter = Router();

router.get("/memecoins/trending", async (req, res) => {
  const limit = Math.min(Number(req.query["limit"]) || 50, 100);
  const sortBy = String(req.query["sortBy"] || "volume");

  let coins: MemeCoin[];
  let source: "dexscreener" | "mock";

  try {
    coins = await fetchMemeCoins(req.log);
    source = "dexscreener";
  } catch (err) {
    req.log.warn({ err }, "Dexscreener meme coins failed — falling back to mock");
    coins = getMockMemeCoins(limit);
    source = "mock";
  }

  const num = (n: number | null): number => (n == null ? -Infinity : n);
  const sorted = [...coins].sort((a, b) => {
    switch (sortBy) {
      case "marketCap": return num(b.marketCap)      - num(a.marketCap);
      case "liquidity": return num(b.liquidity)      - num(a.liquidity);
      case "price":     return num(b.priceUsd)       - num(a.priceUsd);
      case "gainers":   return num(b.priceChange24h) - num(a.priceChange24h);
      case "losers":    return num(a.priceChange24h) - num(b.priceChange24h);
      case "volume":
      default:          return num(b.volume24h)      - num(a.volume24h);
    }
  }).slice(0, limit);

  res.json({ memecoins: sorted, source });
});

export default router;
