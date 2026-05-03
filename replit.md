# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

---

## Artifacts

### Bubbleverse (`artifacts/bubbleverse`)
CryptoBubbles-style NFT market visualization app. React + Vite + TypeScript + Tailwind CSS + Framer Motion + Zustand + TanStack Query + wouter routing + Recharts.

**Routes:**
- `/` → redirects to `/app`
- `/app` — Main bubble universe dashboard (bubbles + data table)
- `/trending` — Trending collections page
- `/watchlist` — User's watchlisted collections (persisted via zustand/localStorage)
- `/portfolio` — Portfolio visualizer (wallet connect coming soon)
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
- `CollectionDrawer` — **Centered modal popup** (not a side drawer)
  - 3×2 stats grid: Supply, Floor Price, 24h Vol, Holders, Top Offer, Listed
  - Recharts `AreaChart` sparkline (seeded random data based on trend direction)
  - Watch toggle, View on OpenSea CTA
- `CollectionTable` — Sortable data table below bubble canvas
  - Columns: #, Collection, Floor Price, Mkt Cap, Top Offer, Volume, Change
  - Click row → opens CollectionDrawer modal
  - Collapse/expand toggle
- `ControlsBar` — Timeframe pills, chain pills, Vol/Sort dropdowns, verified/watchlist toggles, view mode toggle
- `SettingsPanel` — Slide-in panel (gear icon in navbar): Language, Show as currency, Hide zero movements, Account/wallet
- `MenuPanel` — Slide-in panel (hamburger icon in navbar): Sign Up/In tabs, Linked Wallet, 2FA, Terms, Privacy
- `AppFooter` — Footer with copyright + nav links to Contact, Paperworks, About, etc.
- `CollectionAvatar` — Image with graceful initials fallback
- `DataStatusBadge` — "OpenSea live" (green pulse) or "Demo data" (amber)
- `Navbar` — Fixed top bar with logo, search, nav links, Settings icon, Menu icon
- `useStore` — Zustand store (persists watchlist, showAsCurrency, hideZeroMovements, tableCollapsed):
  - `selectedCollection`, `watchlist`, `sortBy`, `timeframe`, `sizeMetric`, `searchQuery`
  - `viewMode`, `verifiedOnly`, `watchlistOnly`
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

**Mock data:**
- 126 Ethereum NFT collections in `artifacts/api-server/src/lib/providers/mock.ts`
- `AV_IMAGES` map: 55+ collections with real `i2c.seadn.io` / CoinGecko logo URLs
- Collections without images use gradient + initials fallback

### API Server (`artifacts/api-server`)
Express 5 API server backing the Bubbleverse frontend.

**Routes:**
- `GET /api/collections/trending?limit=&sortBy=` — Returns top collections sorted
- `GET /api/collections/search?q=` — Search by name/slug
- `GET /api/collections/:slug` — Single collection detail
- `GET /api/status/data-source` — `{ source: "opensea"|"mock", apiKeyPresent: boolean }`
- `GET /api/out/opensea?collection=slug` — Redirects to OpenSea collection page

**Data providers:**
- `src/lib/providers/mock.ts` — 126 Ethereum collections with full mock data + real image URLs
- `src/lib/providers/opensea.ts` — OpenSea API v2 (used when `OPENSEA_API_KEY` env var is set)
- `src/lib/providers/index.ts` — Auto-selects provider based on env

**To enable live OpenSea data:** Add `OPENSEA_API_KEY` as a secret — the server auto-switches from mock to live.
