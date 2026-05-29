# Workspace

## User preferences

- **BubbleVerse scope is permanently NFT-only.** The "Figma redesign + Trending Tokens (SPL)" plan (T001–T009) is rejected for good. Do NOT propose or add: tokens, memecoins, RWA, a full redesign, multi-market tabs, market cap, a "listed" tab, or any unfinished/broken extra sections. Do not ask again about adding tokens or redesigning.
- In-scope only: Solana NFT bubble dashboard, NFT collection list, Top Movers / Gainers / Losers, wallet-address lookup for Solana NFT holdings, Orbis as primary data source with Magic Eden as fallback, smooth CryptoBubbles-style motion, bubble size based only on absolute 24h % movement, correct logos/floor/24h/volume, and Buy/Trade links.

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

---

## Artifacts

### Bubbleverse (`artifacts/bubbleverse`)

CryptoBubbles-style **Solana-only** NFT market visualization app. React + Vite + TypeScript + Tailwind CSS + Framer Motion + Zustand + TanStack Query + wouter routing + Recharts.

**Chain**: Solana exclusively. No Ethereum, no OpenSea, no multi-chain logic.

**Data source**: Magic Eden Solana API (live). Falls back to Solana mock data when ME is unreachable.
- All prices displayed and stored in **SOL** (never ETH, never USD unless explicitly converted).
- `floorPrice` and `avgPrice24hr` from ME are in **lamports** → divided by `1_000_000_000` before use.
- `volumeAll` from the ME popular_collections endpoint is already in **SOL** (not lamports).
- The frontend only consumes normalized `NFTCollection` fields — no raw Magic Eden fields leak through.

**Routes:**
- `/` → redirects to `/app`
- `/app` — Main bubble universe dashboard (bubbles + data table)
- `/trending` — Trending collections page
- `/watchlist` — User's watchlisted collections (persisted via zustand/localStorage)
- `/about` — About page with team cards
- `/contact` — Contact Us page (address, phone, social links)
- `/paperworks` — Paperworks accordion (What are NFTs?, How to Embed, NFT Market, T&C, Privacy)

**App Layout (AppPage):**
- Full-width `BubbleUniverse` physics canvas (flex-1, no sidebar)
- `CollectionTable` sticky bottom panel (260px, collapsible)
- `AppFooter` slim footer with nav links
- Overlays: `CollectionDrawer` (centered modal), `SettingsPanel` (top-left), `MenuPanel` (top-right)
- `WalletConnectModal` — full-screen modal for wallet selection
- `WalletMenu` — dropdown from connected address chip

**App modes (appMode in store):**
- `'market'` — Default: shows all Solana collections from Magic Eden, sorted/filtered by user controls
- `'portfolio'` — Requires connected wallet: fetches Helius DAS data, groups NFTs by collection, displays as portfolio bubbles sized by estimated value (ownedCount × floorPrice)

**Key components:**
- `BubbleUniverse` — Physics-based bubble canvas using RAF + direct DOM updates
  - Market mode: sized by sizeMetric (% Change 24h / Vol / Floor / Listed)
  - Portfolio mode: sized by ownedCount × floorPrice (estimated value)
  - Reduce Motion: lowers MAX_SPEED (0.22) and DRIFT_RANDOM (0.001)
  - Gentle drift, elastic collisions, drag with velocity throw, hover scale
  - Neon glass aesthetic: layered gradients, glow box-shadow
- `CollectionDrawer` — Centered modal popup
  - 3×2 stats grid: Supply, Floor Price, 24h Vol, Holders, Top Offer, Listed
  - Portfolio: shows Est. Portfolio Value row + NFT grid (click → NftDetailPopup)
  - Recharts `AreaChart` sparkline (seeded random data based on trend direction)
  - Watch toggle, "View on Magic Eden" CTA
- `CollectionTable` — Sortable data table below bubble canvas
  - Market columns: #, Collection, Floor Price, Mkt Cap, Top Offer, Volume 24h, Change 24h
  - Portfolio columns: #, Collection, Owned, Floor Price, Est. Value, Change 24h
  - Click row → opens CollectionDrawer modal
  - Collapse/expand toggle
- `ControlsBar` — Market|Portfolio mode toggle + sort pills (Top Volume / Gainers / Losers / Floor Price / Listed) + watchlist star + size dropdown + refresh + view toggle
- `Navbar` — Fixed top bar: BubbleVerse logo, search, nav links, Connect Wallet (opens modal) / wallet chip (opens WalletMenu), Settings icon, Menu icon
- `WalletConnectModal` — Detects installed wallets (Phantom/Solflare/Backpack/Glow), shows install links for others, loading/error states
- `WalletMenu` — Dropdown from connected address: Copy, View on Solscan, Portfolio View, Disconnect
- `NftDetailPopup` — Individual NFT detail: image, name, collection, mint, owner, Solscan/ME links
- `SettingsPanel` — Slide-in panel (gear icon): Language, Show as currency, Hide zero movements, Reduce Motion, Wallet
- `MenuPanel` — Slide-in panel (hamburger icon): Views (Market/Portfolio/Watchlist), App (Settings/About), Legal (Paperworks/T&C/Privacy)
- `AppFooter` — "BubbleVerse 2026" + nav links to Contact, Paperworks, NFT Market, About
- `CollectionAvatar` — Image with graceful initials fallback
- `DataStatusBadge` — "Magic Eden live" (green pulse) or "Demo data" (amber)
- `useStore` — Zustand store (persists: watchlist, showAsCurrency, hideZeroMovements, tableCollapsed, reduceMotion, appMode):
  - `appMode: 'market' | 'portfolio'`, `setAppMode`
  - `selectedCollection`, `watchlist`, `sortBy`, `timeframe`, `sizeMetric`, `searchQuery`
  - `viewMode`, `verifiedOnly`, `watchlistOnly`
  - `walletAddress`, `walletModalOpen`, `walletMenuOpen`
  - `portfolioCollections: PortfolioCollection[]`, `portfolioLoading`
  - `settingsOpen`, `menuOpen`, `showAsCurrency`, `hideZeroMovements`, `tableCollapsed`, `reduceMotion`

**Design tokens:**
- Background: `#041128`, Header: `#071d43`
- Accent gradient: `#16ff9d` → `#f645de`
- Search bg: `#0f2245`, placeholder: `#6193ea`
- Positive change: `#16ff9d`, Negative: `#f645de`, Trending gold: `#f5a623`
- Active pill: `border-[#16ff9d]/60 rounded-[6px]`

**Bubble physics constants:**
- Normal: `MAX_SPEED=0.9`, `MIN_SPEED=0.06`, `DAMPING=0.988`, `WALL_BOUNCE=0.50`
- Reduce Motion: `MAX_SPEED=0.22`, `MIN_SPEED=0.015`, `DRIFT_RANDOM=0.001`
- `INJECT_STR=0.10`, `RELAX_PASSES=8`

**Mock data (fallback):**
- 30 Solana NFT collections in `artifacts/api-server/src/lib/providers/mock.ts`
- Includes Mad Lads, SMB Gen2, Claynosaurz, Famous Fox Federation, and others
- All mock prices in SOL, all mock chain values `"solana"`

### API Server (`artifacts/api-server`)

Express 5 API server backing the Bubbleverse frontend. **Solana-only.**

**Routes:**
- `GET /api/collections/trending?limit=&sortBy=` — Returns top Solana collections sorted
- `GET /api/collections/search?q=` — Search by name/slug
- `GET /api/collections/:slug` — Single collection detail
- `GET /api/status/data-source` — `{ source: "magiceden"|"orbis"|"mock", apiKeyPresent: boolean }`
- `GET /api/out/magiceden?collection=slug` — Redirects to Magic Eden collection page
- `GET /api/wallet-nfts?wallet=<address>` — Returns `{ collections: PortfolioCollection[], source: "helius"|"none"|"error", total: number }` — requires `HELIUS_API_KEY` secret
- `GET /api/wallet/:address/holdings` — Legacy: returns `{ collections: string[], source: "none" }`

**Data providers (priority order):**
- `src/lib/providers/orbis.ts` — Orbis API (**disabled** until `ORBIS_API_KEY` secret is added)
- `src/lib/providers/magiceden.ts` — **Active default.** Magic Eden Solana API v2 (live, no API key required)
  - `fetchPopularList()` — calls `/v2/marketplace/popular_collections?time_range=1d&limit=100`
    - ME only accepts limit=50 or limit=100 (not arbitrary values)
    - `floorPrice` returned in **lamports** → convert with `÷ 1_000_000_000`
    - `volumeAll` returned in **SOL** (not lamports)
  - `fetchStats(symbol)` — calls `/v2/collections/{symbol}/stats`
    - `floorPrice`, `avgPrice24hr`, `volumeAll` all in **lamports**
    - `listedCount` is a plain integer
  - `deduplicateCollections()` — runs after normalization; prefers records with image + floor + change + volume + marketplaceUrl
  - Results cached: list TTL=60s, stats TTL=5min
- `src/lib/providers/mock.ts` — 30 Solana collections fallback (used if ME throws)
- `src/lib/providers/index.ts` — provider selection: Orbis (if key) → Magic Eden → mock on error

**NFTCollection normalized fields (all prices in SOL):**
- `floorPrice: number | null` — SOL. Real live floor from ME `/stats` endpoint (lamports ÷ 1e9). ✅
- `floorCurrency: "SOL"` — always
- `floorChange24h: number | null` — `(floorPrice − avgPrice24hr) / avgPrice24hr × 100`. Both values are real ME data from `/stats` (lamports ÷ 1e9). Positive = floor trading above 24h avg sale (bullish); negative = floor below recent sales (bearish). Not a floor-to-floor history — it is a floor-vs-recent-sales signal. Drives bubble green/pink coloring and Gainers/Losers sort.
- `volume24h: number | null` — All-time cumulative trading volume in SOL (`volumeAll` from `popular_collections`, already in SOL). Real on-chain data — best available proxy for collection activity without an API key.
- `topOffer: number | null` — **always `null` from ME public API.** Was previously fabricated as `floor × 0.95`; removed. Displayed as "—".
- `listedCount: number | null` — from ME `/stats`. ✅
- `marketplaceUrl: string` — always a Magic Eden URL
- `dataSource: "magiceden" | "orbis" | "mock"`
- `chain: "solana"` — always
- `ownedNftCount?: number` — only set for portfolio synthetic collections

**Portfolio flow (wallet-nfts route):**
1. Calls Helius DAS `getAssetsByOwner` (requires `HELIUS_API_KEY` env secret)
2. Normalizes each asset → `WalletNft` (mint, name, image, collectionName, collectionAddress, symbol, owner, compressed, marketplaceUrl)
3. Groups NFTs by `collectionAddress ?? collectionName`
4. Cross-references with active market provider (ME or Orbis) by symbol/name → fills floorPriceSol, floorChange24hPercent, volume24hSol
5. Returns `PortfolioCollection[]` sorted by estimated value (ownedCount × floorPrice)

**To enable portfolio:** Add `HELIUS_API_KEY` as a secret.
**To enable Orbis:** Add `ORBIS_API_KEY` as a secret — server auto-switches, no code change needed.
