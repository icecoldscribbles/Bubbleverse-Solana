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
- `/app` — Main bubble universe (physics bubbles + collection list sidebar)
- `/trending` — Ranked table of collections by volume
- `/watchlist` — User's watchlisted collections (persisted via zustand/localStorage)
- `/portfolio` — Portfolio placeholder
- `/about` — About page

**Key components:**
- `BubbleUniverse` — Physics-based bubble canvas using RAF + direct DOM updates, `renderedIds` state triggers React renders while refs hold physics state
- `CollectionDrawer` — Slide-in detail panel on bubble/list click
- `CollectionList` — Left sidebar (280px, desktop only) sorted list
- `ControlsBar` — Timeframe pills, chain filter, sort dropdown, view toggle, DataStatusBadge
- `CollectionAvatar` — Image with graceful initials fallback
- `DataStatusBadge` — Shows "Live" (green) or "Demo data" (amber) based on API source
- `Navbar` — Fixed top bar with logo, search, nav links
- `useStore` — Zustand store (persists watchlist to localStorage)

**Design tokens:**
- Background: `#041128`, Header: `#071d43`
- Accent gradient: `#16ff9d` → `#f645de`
- Search bg: `#0f2245`, placeholder: `#6193ea`
- Positive change: `#16ff9d`, Negative: `#f645de`, Trending gold: `#f5a623`

### API Server (`artifacts/api-server`)
Express 5 API server backing the Bubbleverse frontend.

**Routes:**
- `GET /api/collections/trending?limit=&sortBy=` — Returns top collections, sorted
- `GET /api/collections/search?q=` — Search collections by name/slug
- `GET /api/collections/:slug` — Single collection detail
- `GET /api/status/data-source` — Reports `{ source: "opensea"|"mock", apiKeyPresent: boolean }`
- `GET /api/out/opensea?collection=slug` — Redirects to OpenSea collection page

**Data providers:**
- `src/lib/providers/mock.ts` — 20 top Ethereum collections with full mock data (always works)
- `src/lib/providers/opensea.ts` — OpenSea API v2 (used when `OPENSEA_API_KEY` env var is set)
- `src/lib/providers/index.ts` — Auto-selects provider based on env

**NFTCollection type** (in `src/lib/providers/types.ts`):
```ts
id, slug, name, description, image, banner, chain, verified,
floorPrice, floorCurrency, floorChange24h,
volume24h, volume7d, volume30d, volumeAll,
sales24h, sales7d, totalSupply, listedCount,
owners, marketCap, royalty, createdDate,
marketplaceUrl, bubbleScore
```
