// ── Solana address validation (client) ──────────────────────────────────────
// Lightweight base58 + 32-byte-length check so we can detect when the user has
// pasted a wallet address into the search bar (vs. a collection name). The
// server re-validates authoritatively before any lookup.

const BASE58_ALPHABET =
  "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

function base58DecodeLength(input: string): number | null {
  const bytes: number[] = [];
  for (const ch of input) {
    let carry = BASE58_ALPHABET.indexOf(ch);
    if (carry === -1) return null;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }
  let leadingZeros = 0;
  for (const ch of input) {
    if (ch === "1") leadingZeros++;
    else break;
  }
  return leadingZeros + bytes.length;
}

/** True if `address` is a syntactically valid Solana public key (32 bytes, base58). */
export function isValidSolanaAddress(address: string): boolean {
  const trimmed = address.trim();
  if (!BASE58_RE.test(trimmed)) return false;
  return base58DecodeLength(trimmed) === 32;
}

/** Shorten an address for display, e.g. "Gjw9…KPFg". */
export function shortenAddress(address: string, chars = 4): string {
  const a = address.trim();
  if (a.length <= chars * 2 + 1) return a;
  return `${a.slice(0, chars)}…${a.slice(-chars)}`;
}
