import { Router, type IRouter } from "express";
import { HealthCheckResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/healthz", (_req, res) => {
  const data = HealthCheckResponse.parse({ status: "ok" });
  res.json(data);
});

// ── App config endpoint ────────────────────────────────────────────────────────
// Exposes non-sensitive configuration to the Vite frontend.
// Accepts both HELIUS_API_KEY and NEXT_PUBLIC_HELIUS_API_KEY so Replit Secrets
// added with either naming convention work without renaming.
router.get("/config", (_req, res) => {
  const heliusKey =
    process.env.HELIUS_API_KEY ?? process.env.NEXT_PUBLIC_HELIUS_API_KEY ?? null;
  const heliusRpcUrl =
    process.env.HELIUS_RPC_URL ?? process.env.NEXT_PUBLIC_HELIUS_RPC_URL ?? null;

  // Construct the RPC URL from the key if an explicit URL wasn't provided
  const rpcUrl =
    heliusRpcUrl ??
    (heliusKey ? `https://mainnet.helius-rpc.com/?api-key=${heliusKey}` : null);

  res.json({
    heliusKeyPresent: !!heliusKey,
    heliusRpcPresent: !!heliusRpcUrl,
    rpcUrl,
  });
});

export default router;
