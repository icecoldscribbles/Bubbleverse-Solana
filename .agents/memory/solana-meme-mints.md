---
name: Solana meme coin mint allowlist
description: Why meme coin trade routing uses a hardcoded mint allowlist and how to expand it safely.
---

Bubbleverse meme coin data flows: Dexscreener `/latest/dex/tokens/{addresses}` → normalize → frontend → Jupiter `https://jup.ag/swap/SOL-{mint}` deep link in the Trade button.

**Rule:** The mint passed to Jupiter MUST come from a hardcoded allowlist, never from `pair.baseToken.address` returned by Dexscreener.

**Why:** Dexscreener returns *any* pair matching a token query — including scam clones that share a symbol. Linking a user to `jup.ag/swap/SOL-<random_mint>` and letting them sign a swap could route real SOL into a worthless or malicious token. By keeping the mint table local and using Dexscreener purely for pricing/volume/logo metadata, the trade button can only ever route to a mint we vetted off-chain (Birdeye / Solscan / project channels).

**How to apply when adding a new coin:**
1. Verify the mint against at least two authoritative sources before adding it to `CANONICAL_MEME_MINTS` in `artifacts/api-server/src/lib/providers/memecoins-dexscreener.ts`.
2. Dexscreener's `/tokens/{addresses}` endpoint accepts up to ~30 comma-separated addresses per request. Beyond that, chunk into multiple fetches and merge.
3. Not every allowlisted mint will return a Solana pair on every fetch — Dexscreener silently drops illiquid or delisted ones. Expect `coins.length <= allowlist.length`.
4. Never resolve mints by symbol search — that is the exact failure mode this allowlist prevents.
