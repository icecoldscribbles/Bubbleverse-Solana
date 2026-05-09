# Workspace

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
- `/portfolio` — Portfolio visualizer (wallet connect via Phantom/Solflare)
- `/about` — About page with team cards
- `/contact` — Contact Us page (address, phone, social links)
- `/paperworks` — Paperworks accordion (What are NFTs?, How to Embed, NFT Market, T&C, Privacy)

**App Layout (AppPage):**
- Full-width `BubbleUniverse` physics canvas (flex-1, no sidebar)
- `CollectionTable` sticky bottom panel (260px, collapsible)
- `AppFooter` slim footer with nav links
- Overlays: `CollectionDrawer` (centered modal), `SettingsPanel` (bottom-left), `MenuPanel` (bottom-right)

**Key components:**
- `BubbleUniverse` — Physics-based bubble canvas using RAF + direct DOM updates
  - Gentle drift, elastic collisions, drag with velocity throw, hover scale
  - Neon glass aesthetic: layered gradients, glow box-shadow
- `CollectionDrawer` — Centered modal popup
  - 3×2 stats grid: Supply, Floor Price, 24h Vol, Holders, Top Offer, Listed
  - Recharts `AreaChart` sparkline (seeded random data based on trend direction)
  - Watch toggle, "View on Magic Eden" CTA
- `CollectionTable` — Sortable data table below bubble canvas
  - Columns: #, Collection, Floor Price, Mkt Cap, Top Offer, Volume 24h, Change 24h
  - Click row → opens CollectionDrawer modal
  - Collapse/expand toggle
- `ControlsBar` — Sort pills (Top Volume / Gainers / Losers / Floor Price / Listed), refresh button, My BubbleVerse toggle
- `Navbar` — Fixed top bar with logo, search, nav links, Connect Wallet button (Phantom/Solflare), Settings icon, Menu icon
- `SettingsPanel` — Slide-in panel (gear icon): Language, Show as currency, Hide zero movements, Account/wallet
- `MenuPanel` — Slide-in panel (hamburger icon): Sign Up/In tabs, Linked Wallet, 2FA, Terms, Privacy
- `AppFooter` — Footer with copyright + nav links to Contact, Paperworks, About, etc.
- `CollectionAvatar` — Image with graceful initials fallback
- `DataStatusBadge` — "Magic Eden live" (green pulse) or "Demo data" (amber)
- `useStore` — Zustand store (persists watchlist, showAsCurrency, hideZeroMovements, tableCollapsed):
  - `selectedCollection`, `watchlist`, `sortBy`, `timeframe`, `sizeMetric`, `searchQuery`
  - `viewMode`, `verifiedOnly`, `watchlistOnly`, `myBubbleVerse`
  - `walletAddress`, `walletCollections`
  - `settingsOpen`, `menuOpen`, `showAsCurrency`, `hideZeroMovements`, `tableCollapsed`

**Design tokens:**
- Background: `#041128`, Header: `#071d43`
- Accent gradient: `#16ff9d` → `#f645de`
- Search bg: `#0f2245`, placeholder: `#6193ea`
- Positive change: `#16ff9d`, Negative: `#f645de`, Trending gold: `#f5a623`
- Active pill: `border-[#16ff9d]/60 rounded-[6px]`

**Bubble physics constants:**
- `MAX_SPEED=0.9`, `MIN_SPEED=0.06`, `DAMPING=0.988`, `WALL_BOUNCE=0.50`
- `DRIFT_RANDOM=0.005`, `INJECT_STR=0.10`, `RELAX_PASSES=8`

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
- `GET /api/status/data-source` — `{ source: "magiceden"|"mock", apiKeyPresent: boolean }`
- `GET /api/out/magiceden?collection=slug` — Redirects to Magic Eden collection page
- `GET /api/wallet/:address/holdings` — Returns `{ collections: string[], source: "helius"|"none"|"error" }`

**Data providers:**
- `src/lib/providers/magiceden.ts` — Magic Eden Solana API v2 (live, no API key required)
  - `fetchPopularList()` — calls `/v2/marketplace/popular_collections?time_range=1d&limit=100`
    - ME only accepts limit=50 or limit=100 (not arbitrary values)
    - `floorPrice` returned in **lamports** → convert with `÷ 1_000_000_000`
    - `volumeAll` returned in **SOL** (not lamports)
  - `fetchStats(symbol)` — calls `/v2/collections/{symbol}/stats`
    - `floorPrice`, `avgPrice24hr`, `volumeAll` all in **lamports**
    - `listedCount` is a plain integer
  - `deduplicateCollections()` — runs after normalization; prefers records with image + floor + change + volume + marketplaceUrl
  - Results cached: list TTL=60s, stats TTL=5min
- `src/lib/providers/mock.ts` — 30 Solana collections fallback
- `src/lib/providers/index.ts` — tries ME provider first, falls back to mock on error

**NFTCollection normalized fields (all prices in SOL):**
- `floorPrice: number | null` — SOL
- `floorCurrency: "SOL"` — always
- `floorChange24h: number | null` — percent, computed as `(floor - avgPrice24hr) / avgPrice24hr × 100`
- `volume24h: number | null` — SOL (proxy: avgPrice24hr from stats)
- `listedCount: number | null`
- `marketplaceUrl: string` — always a Magic Eden URL
- `dataSource: "magiceden" | "mock"`
- `chain: "solana"` — always

**To enable Helius wallet holdings:** Add `HELIUS_API_KEY` as a secret — wallet endpoint uses Helius DAS (`getAssetsByOwner`).
