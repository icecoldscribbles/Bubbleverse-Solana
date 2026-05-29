// ── Bubble sizing ──────────────────────────────────────────────────────────────
// Single source of truth for how big an NFT bubble is.
//
// For this NFT-only MVP, bubble size is driven 100% by ABSOLUTE 24h percentage
// movement — nothing else. No floor price, volume, rank, popularity, random,
// or mixed scoring. Larger absolute % move ⇒ larger bubble.
//
// Size is normalized against the currently visible dataset so each tab
// (Top Movers / Gainers / Losers / Floor Price / main view) scales its bubbles
// relative to what it actually shows.

export interface BubbleRadiusOptions {
  minRadius?: number;
  maxRadius?: number;
}

const DEFAULT_MIN_RADIUS = 38;
const DEFAULT_MAX_RADIUS = 150;

/**
 * Compute a bubble radius from a collection's % change, normalized against the
 * absolute % changes of all currently visible collections.
 *
 * @param change24hPercent   This collection's % change for the active timeframe.
 * @param visibleChanges     The % changes of every collection currently shown.
 * @param options            Optional min/max radius bounds (responsive caps).
 */
export function getBubbleRadius(
  change24hPercent: number | null | undefined,
  visibleChanges: ReadonlyArray<number | null | undefined>,
  options: BubbleRadiusOptions = {},
): number {
  const minRadius = options.minRadius ?? DEFAULT_MIN_RADIUS;
  const maxRadius = options.maxRadius ?? DEFAULT_MAX_RADIUS;

  const movements = visibleChanges.map((v) => Math.abs(v ?? 0));
  const maxMovement = movements.length ? Math.max(...movements) : 0;
  const minMovement = movements.length ? Math.min(...movements) : 0;

  const movement = Math.abs(change24hPercent ?? 0);

  // All visible movers are identical (or there's a single bubble): there is no
  // spread to normalize against, so use a neutral medium radius.
  if (maxMovement === minMovement) {
    return (minRadius + maxRadius) / 2;
  }

  const normalized = (movement - minMovement) / (maxMovement - minMovement);
  const clamped = Math.max(0, Math.min(1, normalized));
  return minRadius + clamped * (maxRadius - minRadius);
}
