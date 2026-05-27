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
  if (floorPrice == null) return '—';
  const curr = floorCurrency ?? 'SOL';
  return `${floorPrice} ${curr}`;
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatVolume(
  value: number | null | undefined,
  currency: string | null | undefined,
): string {
  if (value == null) return '—';
  const curr = currency ?? 'SOL';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M ${curr}`;
  if (value >= 1_000)     return `${(value / 1_000).toFixed(2)}K ${curr}`;
  if (value >= 100)       return `${value.toFixed(0)} ${curr}`;
  return `${value.toFixed(2)} ${curr}`;
}

export function formatNumber(value: number | null | undefined): string {
  if (value == null) return '—';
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
    case '1h':                return c.floorChange1h  ?? null;
    case '6h':                return c.floorChange1h  ?? c.floorChange24h ?? null;
    case '7d':
    case 'week':              return c.floorChange7d  ?? c.floorChange24h ?? null;
    case '30d':
    case 'month':             return c.floorChange30d ?? c.floorChange7d ?? c.floorChange24h ?? null;
    case 'year':              return c.floorChange30d ?? c.floorChange7d ?? c.floorChange24h ?? null;
    case 'day':
    case '24h':
    default:                  return c.floorChange24h ?? null;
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
    case '7d':
    case 'week':  return c.volume7d  ?? c.volume24h ?? null;
    case '30d':
    case 'month': return c.volume30d ?? c.volume7d ?? c.volume24h ?? null;
    case 'year':  return c.volume30d ?? c.volume7d ?? c.volume24h ?? null;
    case 'day':
    case '24h':
    default:      return c.volume24h ?? null;
  }
}

/** Human-readable label for a timeframe key */
export function timeframeLabel(tf: string): string {
  const map: Record<string, string> = {
    '1h': '1H', '6h': '6H', '24h': '24H', '7d': '7D', '30d': '30D',
    'day': '24H', 'week': '7D', 'month': '30D', 'year': '1Y',
  };
  return map[tf] ?? tf.toUpperCase();
}

/** Abbreviate a wallet address */
export function abbreviateAddress(addr: string): string {
  if (addr.length < 10) return addr;
  return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
}

/** Format a USD price — e.g. $0.013, $1.42, $168.42, $1,420 */
export function formatUsd(value: number | null | undefined): string {
  if (value == null || !isFinite(value)) return '—';
  if (value === 0) return '$0';
  const abs = Math.abs(value);
  if (abs >= 1000) return `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  if (abs >= 1)    return `$${value.toFixed(2)}`;
  if (abs >= 0.01) return `$${value.toFixed(3)}`;
  if (abs >= 0.0001) return `$${value.toFixed(5)}`;
  return `$${value.toPrecision(2)}`;
}

/** Compact USD — e.g. $12.21M, $198.21K, $1.42B */
export function formatUsdCompact(value: number | null | undefined): string {
  if (value == null || !isFinite(value)) return '—';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000)     return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000)         return `${sign}$${(abs / 1_000).toFixed(2)}K`;
  return `${sign}$${abs.toFixed(2)}`;
}
