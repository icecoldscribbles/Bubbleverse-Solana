---
name: BubbleUniverse sizing
description: How NFT bubble radius is computed in BubbleVerse.
---

Bubble size is driven **100% by absolute % movement** for the active timeframe —
nothing else (no floor price, volume, rank, popularity, random, or mixed scoring).

**Why:** The user explicitly required, for the NFT-only MVP, that larger absolute
% move ⇒ larger bubble, consistently across every tab/filter/view.

**How to apply:**
- The single source of truth is `getBubbleRadius(change, visibleChanges, {minRadius, maxRadius})`
  in `artifacts/bubbleverse/src/lib/bubble-size.ts`. Use it everywhere bubbles are sized.
- It uses min-max linear normalization over the absolute % changes of the *currently
  visible* collections, so each tab (Top Movers / Gainers / Losers / Floor Price / main)
  scales relative to what it shows. If all movers are equal, it returns a medium radius.
- `BubbleUniverse` derives the change per collection via `getChangeForTimeframe(c, timeframe)`
  and passes the whole `changes` array as the normalization set. It no longer reads
  `store.sizeMetric` at all (the old behavior). Responsive bounds: desktop 38/150,
  tablet 30/110, mobile 24/88, with max also clamped to `min(w,h)*0.24` so bubbles
  never overflow the container.
