---
name: NFT-only scope guard
description: BubbleVerse must stay an NFT-only MVP; tokens/memecoins/RWA/redesign were explicitly and permanently rejected.
---

The user repeatedly (4+ times via user_query) confirmed BubbleVerse must stay a clean
**Solana NFT-only** MVP and permanently rejected a recurring "T001–T009 Figma redesign +
Tokens" plan that kept getting pasted by mistake. The user's final word: "stop asking
whether to add tokens or redesign — the answer is no."

**Do NOT add:** Solana SPL tokens, memecoins, RWA, multi-market tabs/sections, market cap,
a "listed" tab, portfolio views tied to wallet *connect*, or any full Figma redesign / new
pages. Do not re-propose these even if a plan is pasted again.

**Keep / in scope:** NFT bubbles, collection list/table, Top Movers/Gainers/Losers/Floor
Price filters, NFT floor + 24h movement + volume, correct logos, Buy/Trade (Magic Eden)
links, smooth CryptoBubbles-style motion, clean header + favicon, and **wallet-address
lookup** for Solana NFT holdings (see below).

**Wallet-address lookup IS in scope** (do not treat as a scope leak): user pastes a Solana
address into the search bar → server route fetches owned NFTs via Helius DAS
`getAssetsByOwner` (HELIUS_API_KEY server secret) → shows them as bubbles. This is distinct
from the rejected "wallet connect / portfolio" concept. Files like
`fetchWalletCollections`, `routes/wallet.ts`, and `useWalletNfts` are legitimate.

**Data source:** Orbis is the intended primary (needs ORBIS_API_KEY); Magic Eden is the
fallback (no key). Tensor and CoinGecko providers were removed — do not reintroduce them.

**Why:** Scope was deliberately narrowed for a focused MVP; the user locked it permanently.

**Buy-link rule:** getMagicEdenBuyUrl must only honour a provided marketplaceUrl when its
host is magiceden.io; otherwise build the URL from slug/name.
