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
CryptoBubbles-style NFT market visualization app. React + Vite + TypeScript + Tailwind CSS + Framer Motion + Zustand + TanStack Query + wouter routing.

**Routes:**
- `/` — Landing page (hero, features, footer)
- `/app` — Main bubble universe dashboard
- `/trending` — Ranked table of collections by volume
- `/watchlist` — User's watchlisted collections (persisted via zustand/localStorage)
- `/portfolio` — Portfolio visualizer (wallet connect coming soon)
- `/about` — About page

**Key components:**
- `BubbleUniverse` — Physics-based bubble canvas using RAF + direct DOM updates
  - `renderedIds` state triggers React renders; refs hold physics state
  - **Drag support**: pointer events allow dragging bubbles, throws with velocity on release
  - **Hover pause**: bubbles slow to near-stop on hover, scale 1.08
  - **Double-click**: opens collection on OpenSea in new tab
  - Neon glass aesthetic: layered radial gradients, glow box-shadow, backdrop-blur
- `CollectionDrawer` — Slide-in detail panel (right desktop / bottom mobile)
  - Full stats: floor price, 24h/7d/30d volume, sales, listed/supply, holders, market cap, bubble score
  - Watchlist toggle, View on OpenSea, Copy link buttons
- `CollectionList` — Left sidebar (260px desktop) OR full-width list in list view mode
  - Ranked rows with rank number, avatar, name, floor price, change %
  - Watchlist star shows on hover
- `ControlsBar` — Complete controls:
  - Timeframe pills: 1h, 6h, 24h (default), 7d, 30d
  - Chain pills: ETH (active), Base, SOL (disabled)
  - "Vol 24h" = Size metric dropdown (changes bubble sizes): volume24h, volume7d, floorPrice, sales24h, marketCapEstimate, holders, listedCount
  - "Sort: Vol 24h" dropdown: sort order
  - BadgeCheck icon = verified-only toggle (green when active)
  - Star icon = watchlist-only toggle (amber when active)
  - Grid/List view toggle
  - DataStatusBadge
- `CollectionAvatar` — Image with graceful initials fallback, supports `style` prop
- `DataStatusBadge` — "OpenSea live" (green pulse) or "Demo data" (amber)
- `Navbar` — Fixed top bar with logo, search, nav links
- `useStore` — Zustand store (persists watchlist to localStorage):
  - `selectedCollection`, `watchlist`, `sortBy`, `timeframe`, `sizeMetric`, `searchQuery`, `viewMode`, `verifiedOnly`, `watchlistOnly`

**Design tokens:**
- Background: `#041128`, Header: `#071d43`
- Accent gradient: `#16ff9d` → `#f645de`
- Search bg: `#0f2245`, placeholder: `#6193ea`
- Positive change: `#16ff9d`, Negative: `#f645de`, Trending gold: `#f5a623`
- Active pill: `border-[#16ff9d]/60 rounded-[6px]`

**Bubble physics:**
- RAF loop with direct DOM transform updates (never calls React setState per frame)
- Gentle random drift + centre pull + damping
- Elastic bubble-bubble collision with mass-proportional impulse
- Wall bounce with 0.65 restitution
- Drag: pointer capture, velocity throw on release
- Hover: scale 1.08 via transform, velocity damped to near zero

### API Server (`artifacts/api-server`)
Express 5 API server backing the Bubbleverse frontend.

**Routes:**
- `GET /api/collections/trending?limit=&sortBy=` — Returns top collections sorted
- `GET /api/collections/search?q=` — Search by name/slug
- `GET /api/collections/:slug` — Single collection detail
- `GET /api/status/data-source` — `{ source: "opensea"|"mock", apiKeyPresent: boolean }`
- `GET /api/out/opensea?collection=slug` — Redirects to OpenSea collection page

**Data providers:**
- `src/lib/providers/mock.ts` — 20 Ethereum collections (12 verified, 8 unverified) with full mock data
- `src/lib/providers/opensea.ts` — OpenSea API v2 (used when `OPENSEA_API_KEY` env var is set)
- `src/lib/providers/index.ts` — Auto-selects provider based on env

**NFTCollection fields:** id, slug, name, description, image, banner, chain, verified, floorPrice, floorCurrency, floorChange24h, volume24h, volume7d, volume30d, sales24h, listedCount, totalSupply, holders, marketCapEstimate, marketplaceUrl, marketplaces, bubbleScore

**To enable live OpenSea data:** Add `OPENSEA_API_KEY` as a secret — the server auto-switches from mock to live.
