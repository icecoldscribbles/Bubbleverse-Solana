/**
 * Shared display formatters for NFTCollection fields.
 * All functions return "N/A" for null/undefined — never "null", "undefined",
 * "NaN", or a blank string.
 *
 * Floor price is ALWAYS a current collection-level value.
 * Timeframes only control which floorChange* and volume* fields are displayed.
 */

import type { NFTCollection } from './types';

export function formatFloor(
  floorPrice: number | null | undefined,
  floorCurrency: string | null | undefined,
): string {
  if (floorPrice == null) return 'N/A';
  const curr = floorCurrency ?? 'SOL';
  return `${floorPrice} ${curr}`;
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null) return 'N/A';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatVolume(
  value: number | null | undefined,
  currency: string | null | undefined,
): string {
  if (value == null) return 'N/A';
  const curr = currency ?? 'SOL';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M ${curr}`;
  if (value >= 1_000)     return `${(value / 1_000).toFixed(2)}K ${curr}`;
  if (value >= 100)       return `${value.toFixed(0)} ${curr}`;
  return `${value.toFixed(2)} ${curr}`;
}

export function formatNumber(value: number | null | undefined): string {
  if (value == null) return 'N/A';
  return value.toLocaleString();
}

/** Tailwind text-color class for a percent-change value. */
export function changeTextColor(value: number | null | undefined): string {
  if (value == null) return 'text-white/40';
  if (value > 0)     return 'text-[#16ff9d]';
  if (value < 0)     return 'text-[#f645de]';
  return 'text-white/50';
}

/**
 * Pick the correct floor-change field for the active timeframe.
 * Floor PRICE is never touched — only the % change varies.
 */
export function getChangeForTimeframe(
  c: Pick<NFTCollection, 'floorChange1h' | 'floorChange24h' | 'floorChange7d' | 'floorChange30d'>,
  timeframe: string,
): number | null {
  switch (timeframe) {
    case '1h':  return c.floorChange1h  ?? null;
    case '6h':  return c.floorChange1h  ?? c.floorChange24h ?? null;
    case '7d':  return c.floorChange7d  ?? null;
    case '30d': return c.floorChange30d ?? null;
    default:    return c.floorChange24h ?? null;
  }
}

/**
 * Pick the correct volume field for the active timeframe.
 */
export function getVolumeForTimeframe(
  c: Pick<NFTCollection, 'volume24h' | 'volume7d' | 'volume30d'>,
  timeframe: string,
): number | null {
  switch (timeframe) {
    case '7d':  return c.volume7d  ?? null;
    case '30d': return c.volume30d ?? null;
    default:    return c.volume24h ?? null;
  }
}

/** Human-readable label for a timeframe key */
export function timeframeLabel(tf: string): string {
  const map: Record<string, string> = { '1h': '1H', '6h': '6H', '24h': '24H', '7d': '7D', '30d': '30D' };
  return map[tf] ?? tf.toUpperCase();
}

/** Abbreviate a wallet address */
export function abbreviateAddress(addr: string): string {
  if (addr.length < 10) return addr;
  return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
}
