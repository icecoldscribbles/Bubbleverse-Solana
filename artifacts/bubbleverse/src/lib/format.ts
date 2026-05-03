/**
 * Shared display formatters for NFTCollection fields.
 * All functions return "N/A" for null/undefined values — never "null", "undefined",
 * "NaN", or a blank string. Only provider/normalizer code touches raw API fields.
 */

export function formatFloor(
  floorPrice: number | null | undefined,
  floorCurrency: string | null | undefined,
): string {
  if (floorPrice == null) return 'N/A';
  return `${floorPrice} ${floorCurrency ?? 'ETH'}`;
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
  const curr = currency ?? 'ETH';
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B ${curr}`;
  if (value >= 1_000_000)     return `${(value / 1_000_000).toFixed(2)}M ${curr}`;
  if (value >= 1_000)         return `${(value / 1_000).toFixed(2)}K ${curr}`;
  return `${value.toFixed(2)} ${curr}`;
}

export function formatNumber(value: number | null | undefined): string {
  if (value == null) return 'N/A';
  return value.toLocaleString();
}

/** Tailwind text-color class for a percent-change value. */
export function changeTextColor(value: number | null | undefined): string {
  if (value == null)  return 'text-white/40';
  if (value > 0)      return 'text-[#16ff9d]';
  if (value < 0)      return 'text-[#f645de]';
  return 'text-white/50';
}
