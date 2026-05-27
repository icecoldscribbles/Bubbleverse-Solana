import { Router, type IRouter } from "express";
import { fetchSolanaTokens } from "../lib/providers/tokens-coingecko.js";
import { getMockTokens } from "../lib/providers/tokens-mock.js";
import type { TokenAsset } from "../lib/providers/tokens-types.js";

const router: IRouter = Router();

router.get("/tokens/trending", async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 100);
  const sortBy = String(req.query.sortBy || "marketCap");

  let tokens: TokenAsset[];
  let source: "coingecko" | "mock";

  try {
    tokens = await fetchSolanaTokens(limit);
    source = "coingecko";
  } catch (err) {
    req.log.warn({ err }, "CoinGecko Solana tokens failed — falling back to mock");
    tokens = getMockTokens(limit);
    source = "mock";
  }

  const num = (n: number | null): number => (n == null ? -Infinity : n);
  const sorted = [...tokens].sort((a, b) => {
    switch (sortBy) {
      case "price":     return num(b.priceUsd) - num(a.priceUsd);
      case "volume":    return num(b.volume24hUsd) - num(a.volume24hUsd);
      case "fdv":       return num(b.fdvUsd) - num(a.fdvUsd);
      case "gainers":   return num(b.change24hPercent) - num(a.change24hPercent);
      case "losers":    return num(a.change24hPercent) - num(b.change24hPercent);
      case "marketCap":
      default:          return num(b.marketCapUsd) - num(a.marketCapUsd);
    }
  });

  res.json({ tokens: sorted, source });
});

export default router;
