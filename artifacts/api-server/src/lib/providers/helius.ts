// ── Helius DAS API — wallet NFT ownership lookup ─────────────────────────────
// We use the Digital Asset Standard (DAS) `getAssetsByOwner` RPC method to fetch
// every NFT owned by a wallet, then group them by collection.
//
// Docs: https://docs.helius.dev/compression-and-das-api/digital-asset-standard-das-api
//
// HELIUS_API_KEY is a SERVER-SIDE secret. It is never sent to the browser — the
// frontend talks to our /api/wallet-nfts route, which calls Helius on its behalf.

export interface WalletNft {
  mint:              string;
  name:              string;
  image:             string | null;
  collectionName:    string | null;
  collectionAddress: string | null;
  compressed:        boolean;
}

export interface WalletCollectionGroup {
  collectionAddress: string | null;
  collectionName:    string;
  ownedNftCount:     number;
  image:             string | null;   // representative image (first NFT with one)
  nfts:              WalletNft[];
}

const HELIUS_RPC = "https://mainnet.helius-rpc.com";

// ── DAS response shapes (only the fields we read) ────────────────────────────
interface DasFile { uri?: string; cdn_uri?: string; mime?: string }
interface DasGrouping { group_key?: string; group_value?: string; collection_metadata?: { name?: string } }
interface DasAsset {
  id?: string;
  interface?: string;
  compression?: { compressed?: boolean };
  content?: {
    metadata?: { name?: string };
    links?: { image?: string };
    files?: DasFile[];
  };
  grouping?: DasGrouping[];
}
interface DasResult { items?: DasAsset[]; total?: number }
interface DasResponse { result?: DasResult; error?: { message?: string } }

// Interfaces that represent non-fungible assets we want to show as bubbles.
const NFT_INTERFACES = new Set([
  "V1_NFT",
  "V2_NFT",
  "ProgrammableNFT",
  "LEGACY_NFT",
  "MplCoreAsset",
]);

function pickImage(asset: DasAsset): string | null {
  const direct = asset.content?.links?.image;
  if (direct) return direct;
  const file = asset.content?.files?.find((f) => f.cdn_uri || f.uri);
  return file?.cdn_uri ?? file?.uri ?? null;
}

function pickCollection(asset: DasAsset): { address: string | null; name: string | null } {
  const group = asset.grouping?.find((g) => g.group_key === "collection");
  return {
    address: group?.group_value ?? null,
    name:    group?.collection_metadata?.name ?? null,
  };
}

/**
 * Fetch all NFTs owned by a wallet via Helius DAS, grouped by collection.
 * Throws on transport/RPC errors so the route can surface a clean error state.
 */
export async function fetchWalletCollections(
  ownerAddress: string,
  apiKey: string,
): Promise<{ groups: WalletCollectionGroup[]; total: number }> {
  const url = `${HELIUS_RPC}/?api-key=${apiKey}`;

  const all: DasAsset[] = [];
  const PAGE_LIMIT = 1000;
  // Safety bound so a pathological wallet can't loop forever. 100 pages ×
  // 1000 = up to 100k assets, far beyond any realistic NFT wallet.
  const MAX_PAGES = 100;
  let page = 1;
  // DAS paginates; loop until a short page tells us we've collected everything.
  for (; page <= MAX_PAGES; page++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: "bubbleverse-wallet",
        method: "getAssetsByOwner",
        params: {
          ownerAddress,
          page,
          limit: PAGE_LIMIT,
          displayOptions: { showCollectionMetadata: true },
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`Helius RPC HTTP ${res.status}`);
    }
    const data = (await res.json()) as DasResponse;
    if (data.error) {
      throw new Error(`Helius RPC error: ${data.error.message ?? "unknown"}`);
    }
    const items = data.result?.items ?? [];
    all.push(...items);
    if (items.length < PAGE_LIMIT) break;
  }

  // Keep only assets whose interface is an explicitly non-fungible type. Assets
  // with a missing/unknown interface are excluded to guarantee NFT-only output.
  const nfts: WalletNft[] = all
    .filter((a) => !!a.interface && NFT_INTERFACES.has(a.interface))
    .filter((a) => !!a.id)
    .map((a) => {
      const { address, name } = pickCollection(a);
      return {
        mint:              a.id as string,
        name:              a.content?.metadata?.name?.trim() || "Unnamed NFT",
        image:             pickImage(a),
        collectionName:    name,
        collectionAddress: address,
        compressed:        !!a.compression?.compressed,
      };
    });

  // Group by collection address, falling back to collection name, then mint
  // (a one-off NFT with no collection becomes its own single-item group).
  const byKey = new Map<string, WalletCollectionGroup>();
  for (const nft of nfts) {
    const key = nft.collectionAddress ?? nft.collectionName ?? nft.mint;
    let group = byKey.get(key);
    if (!group) {
      group = {
        collectionAddress: nft.collectionAddress,
        collectionName:    nft.collectionName ?? nft.name,
        ownedNftCount:     0,
        image:             null,
        nfts:              [],
      };
      byKey.set(key, group);
    }
    group.ownedNftCount += 1;
    group.nfts.push(nft);
    if (!group.image && nft.image) group.image = nft.image;
  }

  const groups = Array.from(byKey.values()).sort(
    (a, b) => b.ownedNftCount - a.ownedNftCount,
  );

  return { groups, total: nfts.length };
}
