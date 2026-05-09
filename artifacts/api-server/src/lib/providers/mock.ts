import type { NFTCollection, NFTProvider } from "./types.js";

const AV_IMAGES: Record<string, string> = {
  "madlads":               "https://creator-hub-prod.s3.us-east-2.amazonaws.com/madlads_pfp_1681998009624.png",
  "claynosaurz":           "https://creator-hub-prod.s3.us-east-2.amazonaws.com/claynosaurz_pfp_1668654321421.gif",
  "solana_monkey_business":"https://creator-hub-prod.s3.us-east-2.amazonaws.com/solana_monkey_business_pfp_1681249052443.png",
  "okay_bears":            "https://creator-hub-prod.s3.us-east-2.amazonaws.com/okay_bears_pfp_1681251116082.png",
  "famous_fox_federation": "https://creator-hub-prod.s3.us-east-2.amazonaws.com/famous_fox_federation_pfp_1680780750417.png",
  "degods":                "https://creator-hub-prod.s3.us-east-2.amazonaws.com/degods_pfp_1680953289025.png",
};

function slugHash(slug: string): number {
  let h = 5381;
  for (let i = 0; i < slug.length; i++) h = ((h << 5) + h) ^ slug.charCodeAt(i);
  return Math.abs(h);
}

function round(n: number, d = 2): number {
  return Math.round(n * 10 ** d) / 10 ** d;
}

function computeScore(floor: number, vol: number, change: number): number {
  let s = 50;
  s += Math.min(20, vol / 60);
  s += change * 1.5;
  s += Math.min(10, floor * 0.3);
  return Math.max(1, Math.min(100, Math.round(s)));
}

interface MockInput {
  slug: string;
  name: string;
  floor: number;        // SOL
  vol24h: number;       // SOL
  change24h: number;    // %
  supply?: number;
  holders?: number;
  listed?: number;
  image?: string | null;
}

function m({
  slug, name, floor, vol24h, change24h,
  supply = 5000, holders, listed, image,
}: MockInput): NFTCollection {
  const h    = slugHash(slug);
  const meUrl = `https://magiceden.io/marketplace/${slug}`;

  const c24      = change24h;
  const change1h = round(c24 * (0.06 + (h % 20) / 200));
  const change7d = round(c24 * (1.8  + (h % 40) / 100));
  const change30d = round(c24 * (4.5  + (h % 80) / 100));

  const vol7d    = round(vol24h * (6.2  + (h % 30) / 20));
  const vol30d   = round(vol24h * (25.5 + (h % 50) / 10));
  const sales24h = Math.max(1, Math.round((vol24h / floor) * (0.7 + (h % 10) / 30)));
  const listed_  = listed ?? Math.round(supply * (0.03 + (h % 10) / 500));
  const img      = image !== undefined ? image : (AV_IMAGES[slug] ?? null);

  return {
    id:            slug,
    slug,
    symbol:        slug,
    name,
    chain:         "solana",
    image:         img,
    banner:        null,
    description:   null,
    floorPrice:    floor,
    floorCurrency: "SOL",
    floorChange1h:  change1h,
    floorChange24h: c24,
    floorChange7d:  change7d,
    floorChange30d: change30d,
    volume24h:     vol24h,
    volume7d:      vol7d,
    volume30d:     vol30d,
    sales24h,
    listedCount:   listed_,
    totalSupply:   supply,
    holders:       holders ?? Math.round(supply * (0.55 + (h % 20) / 100)),
    marketCapEstimate: round(floor * supply),
    verified:      true,
    marketplaceUrl: meUrl,
    marketplaces:  { openSea: null, magicEden: meUrl },
    topOffer:      round(floor * (0.93 + (h % 5) / 100)),
    bubbleScore:   computeScore(floor, vol24h, c24),
    dataSource:    "mock",
  };
}

const SOLANA_MOCK: NFTCollection[] = [
  m({ slug: "madlads",                name: "Mad Lads",                  floor: 13.5,  vol24h: 850,  change24h:  3.2,  supply: 10000, listed: 280 }),
  m({ slug: "solana_monkey_business", name: "SMB Gen2",                  floor: 65.0,  vol24h: 420,  change24h: -1.8,  supply:  5000, listed:  95 }),
  m({ slug: "claynosaurz",            name: "Claynosaurz",               floor:  3.8,  vol24h: 380,  change24h:  7.4,  supply: 10000, listed: 310 }),
  m({ slug: "okay_bears",             name: "Okay Bears",                floor:  7.2,  vol24h: 290,  change24h:  2.1,  supply: 10000, listed: 220 }),
  m({ slug: "famous_fox_federation",  name: "Famous Fox Federation",     floor:  4.1,  vol24h: 260,  change24h: -0.9,  supply:  7777, listed: 185 }),
  m({ slug: "tensorians",             name: "Tensorians",                floor:  6.5,  vol24h: 240,  change24h:  1.5,  supply:  4444, listed: 130 }),
  m({ slug: "degods",                 name: "DeGods",                    floor:  6.8,  vol24h: 210,  change24h: -2.4,  supply: 10000, listed: 320 }),
  m({ slug: "y00ts",                  name: "y00ts",                     floor:  3.2,  vol24h: 180,  change24h:  0.8,  supply: 15000, listed: 450 }),
  m({ slug: "aurory",                 name: "Aurory",                    floor:  1.2,  vol24h: 150,  change24h:  4.5,  supply: 10000, listed: 390 }),
  m({ slug: "degenerate_ape_academy", name: "Degenerate Ape Academy",    floor:  5.5,  vol24h: 140,  change24h: -1.2,  supply: 10000, listed: 260 }),
  m({ slug: "galactic_geckos",        name: "Galactic Geckos",           floor:  2.1,  vol24h: 120,  change24h:  3.8,  supply: 11111, listed: 420 }),
  m({ slug: "cets_on_creck",          name: "Cets on Creck",             floor:  0.8,  vol24h: 110,  change24h: -0.5,  supply:  6666, listed: 310 }),
  m({ slug: "froganas",               name: "Froganas",                  floor:  1.8,  vol24h:  95,  change24h:  5.2,  supply:  3333, listed: 140 }),
  m({ slug: "catalina_whale_mixer",   name: "Catalina Whale Mixer",      floor:  3.5,  vol24h:  90,  change24h: -1.8,  supply:  5000, listed: 175 }),
  m({ slug: "bodoggos",               name: "BoDoggos",                  floor:  0.6,  vol24h:  85,  change24h:  2.3,  supply:  7777, listed: 480 }),
  m({ slug: "primates",               name: "Primates",                  floor:  2.4,  vol24h:  80,  change24h:  1.1,  supply:  5000, listed: 195 }),
  m({ slug: "stoned_ape_crew",        name: "Stoned Ape Crew",           floor:  1.5,  vol24h:  75,  change24h: -3.2,  supply:  5000, listed: 230 }),
  m({ slug: "pesky_penguins",         name: "Pesky Penguins",            floor:  0.4,  vol24h:  70,  change24h:  0.7,  supply:  8888, listed: 640 }),
  m({ slug: "shadowy_super_coders",   name: "Shadowy Super Coders",      floor:  1.1,  vol24h:  65,  change24h: -0.8,  supply: 10000, listed: 380 }),
  m({ slug: "solana_slugs",           name: "Solana Slugs",              floor:  0.5,  vol24h:  60,  change24h:  1.4,  supply:  5000, listed: 520 }),
  m({ slug: "bold_badgers",           name: "Bold Badgers",              floor:  1.3,  vol24h:  55,  change24h:  2.7,  supply:  5555, listed: 270 }),
  m({ slug: "rabbit_hole",            name: "Rabbit Hole",               floor:  1.7,  vol24h:  50,  change24h: -4.1,  supply:  4444, listed: 155 }),
  m({ slug: "lifinity-flares",        name: "Lifinity Flares",           floor:  0.8,  vol24h:  42,  change24h:  3.2,  supply:  5000, listed: 290 }),
  m({ slug: "taiyo_robotics",         name: "Taiyo Robotics",            floor:  0.7,  vol24h:  38,  change24h: -2.1,  supply:  5555, listed: 340 }),
  m({ slug: "cyberfrogz",             name: "CyberFrogz",                floor:  0.5,  vol24h:  35,  change24h:  0.5,  supply:  6666, listed: 410 }),
  m({ slug: "portals",                name: "Portals",                   floor:  2.2,  vol24h:  28,  change24h:  1.9,  supply:  5000, listed: 120 }),
  m({ slug: "blocksmithlabs",         name: "Blocksmith Labs",            floor:  0.6,  vol24h:  22,  change24h: -0.9,  supply:  5000, listed: 285 }),
  m({ slug: "pixel_critters",         name: "Pixel Critters",            floor:  0.3,  vol24h:  20,  change24h:  1.8,  supply:  7777, listed: 560 }),
  m({ slug: "aurorians",              name: "Aurorians",                 floor:  0.3,  vol24h:  18,  change24h: -1.5,  supply: 10000, listed: 720 }),
  m({ slug: "solsurfers",             name: "Sol Surfers",               floor:  0.4,  vol24h:  15,  change24h:  0.3,  supply:  5000, listed: 350 }),
];

export class MockProvider implements NFTProvider {
  async getTrendingCollections(params?: { limit?: number; sortBy?: string }): Promise<NFTCollection[]> {
    const limit  = params?.limit ?? 50;
    const sortBy = params?.sortBy ?? "volume24h";

    const data = SOLANA_MOCK.slice(0, limit);
    return [...data].sort((a, b) => {
      if (sortBy === "gainers")    return (b.floorChange24h ?? -999) - (a.floorChange24h ?? -999);
      if (sortBy === "losers")     return (a.floorChange24h ?? 999)  - (b.floorChange24h ?? 999);
      if (sortBy === "floorPrice") return (b.floorPrice ?? 0) - (a.floorPrice ?? 0);
      if (sortBy === "listedCount")return (b.listedCount ?? 0) - (a.listedCount ?? 0);
      return (b.volume24h ?? 0) - (a.volume24h ?? 0);
    });
  }

  async searchCollections(query: string): Promise<NFTCollection[]> {
    const q = query.toLowerCase();
    return SOLANA_MOCK.filter(
      (c) => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q)
    );
  }

  async getCollection(slug: string): Promise<NFTCollection | null> {
    return SOLANA_MOCK.find((c) => c.slug === slug) ?? null;
  }
}
