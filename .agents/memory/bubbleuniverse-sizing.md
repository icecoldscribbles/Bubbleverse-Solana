---
name: BubbleUniverse sizing key
description: How BubbleUniverse picks the field that drives bubble size, and why per-page metric toggles must mutate the global store.
---

`BubbleUniverse` does not take a `sizeBy` prop. It reads `store.sizeMetric` (a string) and indexes each collection by that key: `collection[sizeMetric]`.

**Why:** Originally NFT-only, so the metric was a global setting persisted in the store (`floorChange24h`, `volume24h`, etc).

**How to apply:** Any page that introduces its own size toggle (e.g. HomePage's Volume / MCap / Liquidity for meme coins) MUST:
1. Pre-bake the chosen metric value into a known field on each synthesized collection (we reuse `marketCapEstimate`).
2. Force `store.sizeMetric` to that field name on mount and whenever the toggle changes.
3. Any *other* page that shares BubbleUniverse must reset `store.sizeMetric` on its own mount to a value that makes sense for its data (NftsPage resets to `"volume24h"`).

Forgetting step 2 leaves bubble sizes driven by whatever the previously-visited page left in the store — a silent bug with no console warning. If you ever refactor this, the cleaner fix is to add an optional `sizeBy` prop to BubbleUniverse and have it override the store value.
