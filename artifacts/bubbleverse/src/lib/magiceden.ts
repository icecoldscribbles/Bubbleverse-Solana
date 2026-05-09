// ── Magic Eden buy link helper ────────────────────────────────────────────────
// Single source of truth — update REF_TAG when an official affiliate code is
// provided by Magic Eden.

const REF_TAG = 'bubbleverse';

interface MagicEdenLinkable {
  marketplaceUrl?: string | null;
  slug?: string;
  name: string;
}

export function getMagicEdenBuyUrl(collection: MagicEdenLinkable): string {
  if (collection.marketplaceUrl) {
    try {
      const url = new URL(collection.marketplaceUrl);
      url.searchParams.set('ref', REF_TAG);
      return url.toString();
    } catch {
      // fall through
    }
  }
  if (collection.slug) {
    return `https://magiceden.io/marketplace/${encodeURIComponent(collection.slug)}?ref=${REF_TAG}`;
  }
  return `https://magiceden.io/collections/solana?search=${encodeURIComponent(collection.name)}&ref=${REF_TAG}`;
}
