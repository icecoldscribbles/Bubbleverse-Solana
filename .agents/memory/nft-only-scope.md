---
name: NFT-only scope guard
description: BubbleVerse must stay an NFT-only MVP; tokens/wallet/portfolio/redesign were explicitly rejected.
---

The user repeatedly (3+ times via user_query) confirmed BubbleVerse must stay a clean
**Solana NFT-only** MVP and rejected a recurring "T001–T009 Figma redesign + Tokens" plan
that kept getting pasted by mistake.

**Do NOT add:** Solana SPL tokens, memecoins, RWA, multi-market tabs/sections, wallet
connect, portfolio views, or any full Figma redesign / new pages.

**Keep:** NFT bubbles, collection list/table, Top Movers/Gainers/Losers/Floor Price
filters, NFT floor + 24h movement, Buy/Trade (Magic Eden) links, clean header + favicon.

**Why:** Scope was deliberately narrowed for a focused MVP. If a tokens/redesign plan
appears again, confirm with the user before acting — it has been a paste mistake every time.

**How to apply:** When auditing for "scope leaks", look for leftover token-types/memecoin-types
files, /meme-coins or /portfolio routes, wallet provider helpers (Helius getAssetsByOwner,
fetchWalletAssets/fetchWalletCollections), and wallet-connect store fields/UI.

**Buy-link rule:** getMagicEdenBuyUrl must only honour a provided marketplaceUrl when its
host is magiceden.io; otherwise build the URL from slug/name. Other providers (Tensor/Orbis)
can emit non-ME marketplace URLs.
