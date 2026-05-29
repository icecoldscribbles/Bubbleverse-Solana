// ── Solana address validation ───────────────────────────────────────────────
// A Solana public key is a 32-byte value, base58-encoded. Base58 encoding of 32
// bytes is always 32–44 characters and uses the Bitcoin/Solana base58 alphabet
// (no 0, O, I, l). We validate the alphabet + length, then decode and confirm the
// byte length is exactly 32. This avoids pulling in @solana/web3.js just to
// validate a string.

const BASE58_ALPHABET =
  "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

/** Decode a base58 string to its byte length, or null if a char is invalid. */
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
  // Each leading '1' encodes one leading zero byte.
  let leadingZeros = 0;
  for (const ch of input) {
    if (ch === "1") leadingZeros++;
    else break;
  }
  return leadingZeros + bytes.length;
}

/**
 * Returns true if `address` is a syntactically valid Solana public key
 * (base58, decodes to exactly 32 bytes).
 */
export function isValidSolanaAddress(address: string): boolean {
  const trimmed = address.trim();
  if (!BASE58_RE.test(trimmed)) return false;
  return base58DecodeLength(trimmed) === 32;
}
