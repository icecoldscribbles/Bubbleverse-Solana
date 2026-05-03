import type { NFTCollection, NFTProvider } from "./types.js";

const cg = (url: string) => url;
const avatar = (seed: string) =>
  `https://api.dicebear.com/7.x/shapes/svg?seed=${seed}&backgroundColor=0a1e40,071d43&shapeColor=16ff9d,f645de,6193ea,f5a623`;

function computeBubbleScore(c: Omit<NFTCollection, "bubbleScore">): number {
  let score = 50;
  if (c.volume24h)     score += Math.min(20, c.volume24h / 100);
  if (c.floorChange24h) score += c.floorChange24h * 1.5;
  if (c.sales24h)      score += Math.min(10, c.sales24h / 50);
  return Math.max(0, Math.min(100, Math.round(score)));
}

function m(partial: Omit<NFTCollection, "dataSource" | "bubbleScore">): NFTCollection {
  const base = { ...partial, dataSource: "mock" as const };
  return { ...base, bubbleScore: computeBubbleScore(base) };
}

export const MOCK_COLLECTIONS: NFTCollection[] = [
  m({
    id: "boredapeyachtclub", name: "Bored Ape Yacht Club", slug: "boredapeyachtclub",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/20/small/bored-ape-yacht-club.png?1707287177"),
    banner: null,
    description: "The Bored Ape Yacht Club is a collection of 10,000 unique Bored Ape NFTs.",
    floorPrice: 11.5, floorCurrency: "ETH", floorChange24h: 3.2,
    volume24h: 842, volume7d: 5210, volume30d: 21400, sales24h: 73, listedCount: 432,
    totalSupply: 10000, holders: 5421, marketCapEstimate: 115000, verified: true,
    marketplaceUrl: "https://opensea.io/collection/boredapeyachtclub",
    marketplaces: { openSea: "https://opensea.io/collection/boredapeyachtclub" },
  }),
  m({
    id: "cryptopunks", name: "CryptoPunks", slug: "cryptopunks",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/270/small/cryptopunks.png?1707287245"),
    banner: null,
    description: "10,000 unique collectible characters with proof of ownership stored on the Ethereum blockchain.",
    floorPrice: 46.8, floorCurrency: "ETH", floorChange24h: -1.4,
    volume24h: 1240, volume7d: 8900, volume30d: 36000, sales24h: 26, listedCount: 192,
    totalSupply: 10000, holders: 3612, marketCapEstimate: 468000, verified: true,
    marketplaceUrl: "https://opensea.io/collection/cryptopunks",
    marketplaces: { openSea: "https://opensea.io/collection/cryptopunks" },
  }),
  m({
    id: "pudgypenguins", name: "Pudgy Penguins", slug: "pudgypenguins",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/38/small/pudgy.jpg?1730778323"),
    banner: null,
    description: "A collection of 8888 unique Pudgy Penguins NFTs living on the Ethereum blockchain.",
    floorPrice: 14.2, floorCurrency: "ETH", floorChange24h: 5.8,
    volume24h: 1870, volume7d: 11200, volume30d: 43000, sales24h: 131, listedCount: 310,
    totalSupply: 8888, holders: 4820, marketCapEstimate: 126416, verified: true,
    marketplaceUrl: "https://opensea.io/collection/pudgypenguins",
    marketplaces: { openSea: "https://opensea.io/collection/pudgypenguins" },
  }),
  m({
    id: "azuki", name: "Azuki", slug: "azuki",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/246/small/azuki-ezgif.com-avif-to-webp-converter.webp?1719456493"),
    banner: null,
    description: "Azuki starts with a collection of 10,000 avatars that give you membership access to The Garden.",
    floorPrice: 5.4, floorCurrency: "ETH", floorChange24h: -2.1,
    volume24h: 620, volume7d: 3800, volume30d: 15200, sales24h: 114, listedCount: 520,
    totalSupply: 10000, holders: 4701, marketCapEstimate: 54000, verified: true,
    marketplaceUrl: "https://opensea.io/collection/azuki",
    marketplaces: { openSea: "https://opensea.io/collection/azuki" },
  }),
  m({
    id: "miladymaker", name: "Milady Maker", slug: "miladymaker",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/317/small/milady.webp?1719455785"),
    banner: null,
    description: "Radically self-expressive aesthetic. 10,000 on-chain generated Milady NFTs.",
    floorPrice: 3.8, floorCurrency: "ETH", floorChange24h: 8.9,
    volume24h: 980, volume7d: 5600, volume30d: 22000, sales24h: 257, listedCount: 680,
    totalSupply: 10000, holders: 3180, marketCapEstimate: 38000, verified: true,
    marketplaceUrl: "https://opensea.io/collection/milady",
    marketplaces: { openSea: "https://opensea.io/collection/milady" },
  }),
  m({
    id: "doodles-official", name: "Doodles", slug: "doodles-official",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/242/small/3R7s-ZV0_400x400.jpg?1707287234"),
    banner: null,
    description: "A community-driven collectibles project featuring art by Burnt Toast.",
    floorPrice: 1.6, floorCurrency: "ETH", floorChange24h: -0.6,
    volume24h: 190, volume7d: 1140, volume30d: 4600, sales24h: 118, listedCount: 740,
    totalSupply: 10000, holders: 4920, marketCapEstimate: 16000, verified: false,
    marketplaceUrl: "https://opensea.io/collection/doodles-official",
    marketplaces: { openSea: "https://opensea.io/collection/doodles-official" },
  }),
  m({
    id: "mutant-ape-yacht-club", name: "Mutant Ape Yacht Club", slug: "mutant-ape-yacht-club",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/104/small/mayc.png?1707287200"),
    banner: null,
    description: "The MUTANT APE YACHT CLUB is a collection of up to 20,000 Mutant Apes.",
    floorPrice: 2.8, floorCurrency: "ETH", floorChange24h: 1.2,
    volume24h: 430, volume7d: 2600, volume30d: 10400, sales24h: 153, listedCount: 890,
    totalSupply: 19446, holders: 11920, marketCapEstimate: 54488, verified: true,
    marketplaceUrl: "https://opensea.io/collection/mutant-ape-yacht-club",
    marketplaces: { openSea: "https://opensea.io/collection/mutant-ape-yacht-club" },
  }),
  m({
    id: "clonex", name: "CloneX", slug: "clonex",
    chain: "ethereum",
    image: avatar("clonex"),
    banner: null,
    description: "RTFKT CloneX — a next generation avatar collection by RTFKT and Takashi Murakami.",
    floorPrice: 1.2, floorCurrency: "ETH", floorChange24h: -3.8,
    volume24h: 165, volume7d: 990, volume30d: 3960, sales24h: 137, listedCount: 1040,
    totalSupply: 19437, holders: 9218, marketCapEstimate: 23324, verified: true,
    marketplaceUrl: "https://opensea.io/collection/clonex",
    marketplaces: { openSea: "https://opensea.io/collection/clonex" },
  }),
  m({
    id: "proof-moonbirds", name: "Moonbirds", slug: "proof-moonbirds",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/349/small/moobirds.webp?1719455973"),
    banner: null,
    description: "A collection of 10,000 utility-enabled PFPs with richly diverse rarity-powered traits.",
    floorPrice: 0.9, floorCurrency: "ETH", floorChange24h: -5.2,
    volume24h: 82, volume7d: 490, volume30d: 1960, sales24h: 91, listedCount: 860,
    totalSupply: 10000, holders: 6128, marketCapEstimate: 9000, verified: false,
    marketplaceUrl: "https://opensea.io/collection/proof-moonbirds",
    marketplaces: { openSea: "https://opensea.io/collection/proof-moonbirds" },
  }),
  m({
    id: "meebits", name: "Meebits", slug: "meebits",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/28/small/meebits.png?1707287182"),
    banner: null,
    description: "Meebits are 20,000 unique 3D voxel characters, created by a custom generative algorithm.",
    floorPrice: 2.1, floorCurrency: "ETH", floorChange24h: 0.3,
    volume24h: 220, volume7d: 1320, volume30d: 5280, sales24h: 104, listedCount: 1180,
    totalSupply: 20000, holders: 6920, marketCapEstimate: 42000, verified: true,
    marketplaceUrl: "https://opensea.io/collection/meebits",
    marketplaces: { openSea: "https://opensea.io/collection/meebits" },
  }),
  m({
    id: "world-of-women-nft", name: "World of Women", slug: "world-of-women-nft",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/49/small/world-of-women.png?1707287188"),
    banner: null,
    description: "A collection of 10,000 NFTs celebrating women in Web3.",
    floorPrice: 0.7, floorCurrency: "ETH", floorChange24h: 2.8,
    volume24h: 68, volume7d: 410, volume30d: 1640, sales24h: 97, listedCount: 920,
    totalSupply: 10000, holders: 5810, marketCapEstimate: 7000, verified: false,
    marketplaceUrl: "https://opensea.io/collection/world-of-women-nft",
    marketplaces: { openSea: "https://opensea.io/collection/world-of-women-nft" },
  }),
  m({
    id: "art-blocks", name: "Art Blocks", slug: "art-blocks",
    chain: "ethereum",
    image: avatar("art-blocks"),
    banner: null,
    description: "Art Blocks is a platform focused on genuinely programmable on demand generative content.",
    floorPrice: 0.15, floorCurrency: "ETH", floorChange24h: -1.0,
    volume24h: 45, volume7d: 270, volume30d: 1080, sales24h: 300, listedCount: 2100,
    totalSupply: 150000, holders: 41000, marketCapEstimate: 22500, verified: false,
    marketplaceUrl: "https://opensea.io/collection/art-blocks",
    marketplaces: { openSea: "https://opensea.io/collection/art-blocks" },
  }),
  m({
    id: "otherdeed", name: "Otherdeed for Otherside", slug: "otherdeed",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/366/small/otherdeed-for-otherside.jpg?1707287287"),
    banner: null,
    description: "Otherdeed is the key to claiming land in Otherside.",
    floorPrice: 0.6, floorCurrency: "ETH", floorChange24h: 4.1,
    volume24h: 320, volume7d: 1920, volume30d: 7680, sales24h: 533, listedCount: 4200,
    totalSupply: 100000, holders: 34000, marketCapEstimate: 60000, verified: true,
    marketplaceUrl: "https://opensea.io/collection/otherdeed",
    marketplaces: { openSea: "https://opensea.io/collection/otherdeed" },
  }),
  m({
    id: "lil-pudgys", name: "Lil Pudgys", slug: "lil-pudgys",
    chain: "ethereum",
    image: avatar("lil-pudgys"),
    banner: null,
    description: "Lil Pudgys are 22,222 cute little NFTs inspired by Pudgy Penguins.",
    floorPrice: 0.8, floorCurrency: "ETH", floorChange24h: 7.4,
    volume24h: 760, volume7d: 4560, volume30d: 18240, sales24h: 950, listedCount: 1680,
    totalSupply: 22222, holders: 8100, marketCapEstimate: 17777, verified: true,
    marketplaceUrl: "https://opensea.io/collection/lil-pudgys",
    marketplaces: { openSea: "https://opensea.io/collection/lil-pudgys" },
  }),
  m({
    id: "nakamigos", name: "Nakamigos", slug: "nakamigos",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/3134/small/nakamigos.png?1707289851"),
    banner: null,
    description: "20,000 pixel characters built on-chain using HiPo (High Potency Pixel Art).",
    floorPrice: 0.18, floorCurrency: "ETH", floorChange24h: -4.3,
    volume24h: 38, volume7d: 228, volume30d: 912, sales24h: 211, listedCount: 1800,
    totalSupply: 20000, holders: 7200, marketCapEstimate: 3600, verified: false,
    marketplaceUrl: "https://opensea.io/collection/nakamigos",
    marketplaces: { openSea: "https://opensea.io/collection/nakamigos" },
  }),
  m({
    id: "checks-vv-originals", name: "Checks - VV Originals", slug: "checks-vv-originals",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/3524/small/checks-vv-originals.png?1707290068"),
    banner: null,
    description: "Checks are a fully on-chain artwork exploring the value of attention.",
    floorPrice: 0.35, floorCurrency: "ETH", floorChange24h: 6.3,
    volume24h: 120, volume7d: 720, volume30d: 2880, sales24h: 342, listedCount: 2100,
    totalSupply: 16031, holders: 5600, marketCapEstimate: 5610, verified: false,
    marketplaceUrl: "https://opensea.io/collection/checks-vv-originals",
    marketplaces: { openSea: "https://opensea.io/collection/checks-vv-originals" },
  }),
  m({
    id: "the-captainz", name: "The Captainz", slug: "the-captainz",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/2510/small/the-captainz.png?1707288394"),
    banner: null,
    description: "The Captainz is a PFP collection by Memeland.",
    floorPrice: 1.1, floorCurrency: "ETH", floorChange24h: 2.6,
    volume24h: 250, volume7d: 1500, volume30d: 6000, sales24h: 227, listedCount: 820,
    totalSupply: 9999, holders: 4200, marketCapEstimate: 10999, verified: true,
    marketplaceUrl: "https://opensea.io/collection/the-captainz",
    marketplaces: { openSea: "https://opensea.io/collection/the-captainz" },
  }),
  m({
    id: "beanz-official", name: "Beanz Official", slug: "beanz-official",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/292/small/beanz-official.jpg?1707287256"),
    banner: null,
    description: "Beanz are the companions to Azuki.",
    floorPrice: 0.55, floorCurrency: "ETH", floorChange24h: -1.9,
    volume24h: 145, volume7d: 870, volume30d: 3480, sales24h: 263, listedCount: 2800,
    totalSupply: 19950, holders: 7420, marketCapEstimate: 10972, verified: true,
    marketplaceUrl: "https://opensea.io/collection/beanz-official",
    marketplaces: { openSea: "https://opensea.io/collection/beanz-official" },
  }),
  m({
    id: "cool-cats-nft", name: "Cool Cats", slug: "cool-cats-nft",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/48/small/coolcats.png?1707287187"),
    banner: null,
    description: "Cool Cats is a collection of 9,999 randomly generated and stylistically curated NFTs.",
    floorPrice: 0.45, floorCurrency: "ETH", floorChange24h: -0.2,
    volume24h: 58, volume7d: 348, volume30d: 1392, sales24h: 128, listedCount: 1100,
    totalSupply: 9999, holders: 5210, marketCapEstimate: 4499, verified: false,
    marketplaceUrl: "https://opensea.io/collection/cool-cats-nft",
    marketplaces: { openSea: "https://opensea.io/collection/cool-cats-nft" },
  }),
  m({
    id: "degods", name: "DeGods", slug: "degods",
    chain: "ethereum",
    image: cg("https://coin-images.coingecko.com/nft_contracts/images/3145/small/degods.jpg?1727054998"),
    banner: null,
    description: "A collection of 10,000 DeGods — an exclusive group of degenerates, punks, and misfits.",
    floorPrice: 0.4, floorCurrency: "ETH", floorChange24h: 11.1,
    volume24h: 480, volume7d: 2880, volume30d: 11520, sales24h: 1200, listedCount: 2600,
    totalSupply: 10000, holders: 3800, marketCapEstimate: 4000, verified: false,
    marketplaceUrl: "https://opensea.io/collection/degods",
    marketplaces: { openSea: "https://opensea.io/collection/degods" },
  }),
];

export class MockProvider implements NFTProvider {
  async getTrendingCollections(params?: {
    limit?: number;
    sortBy?: string;
  }): Promise<NFTCollection[]> {
    const limit  = params?.limit  ?? 20;
    const sortBy = params?.sortBy ?? "volume24h";

    const sorted = [...MOCK_COLLECTIONS].sort((a, b) => {
      switch (sortBy) {
        case "floorPrice":    return (b.floorPrice    ?? 0) - (a.floorPrice    ?? 0);
        case "floorChange24h":return (b.floorChange24h?? 0) - (a.floorChange24h?? 0);
        case "sales24h":      return (b.sales24h      ?? 0) - (a.sales24h      ?? 0);
        case "bubbleScore":   return (b.bubbleScore   ?? 0) - (a.bubbleScore   ?? 0);
        case "volume7d":      return (b.volume7d      ?? 0) - (a.volume7d      ?? 0);
        default:              return (b.volume24h     ?? 0) - (a.volume24h     ?? 0);
      }
    });

    return sorted.slice(0, limit);
  }

  async searchCollections(query: string): Promise<NFTCollection[]> {
    const q = query.toLowerCase();
    return MOCK_COLLECTIONS.filter(
      (c) => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q),
    );
  }

  async getCollection(slug: string): Promise<NFTCollection | null> {
    return MOCK_COLLECTIONS.find((c) => c.slug === slug) ?? null;
  }
}
