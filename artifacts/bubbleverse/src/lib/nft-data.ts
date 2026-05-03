export interface NFT {
  id: string;
  name: string;
  collection: string;
  creator: string;
  priceEth: number;
  priceUsd: number;
  rarity: "Common" | "Rare" | "Epic" | "Legendary";
  lastSaleEth: number;
  imageUrl: string;
  color: string;
  size: number;
}

export const nfts: NFT[] = [
  {
    id: "001",
    name: "Void Wanderer #001",
    collection: "Cosmic Entities",
    creator: "0xVoid...",
    priceEth: 4.5,
    priceUsd: 12500,
    rarity: "Legendary",
    lastSaleEth: 3.2,
    imageUrl: "/assets/nfts/void-wanderer.png",
    color: "#6b21a8",
    size: 1.5
  },
  {
    id: "042",
    name: "Crystal Garden #042",
    collection: "Alien Flora",
    creator: "0xBotanist...",
    priceEth: 1.2,
    priceUsd: 3300,
    rarity: "Rare",
    lastSaleEth: 0.8,
    imageUrl: "/assets/nfts/crystal-garden.png",
    color: "#059669",
    size: 1.2
  },
  {
    id: "117",
    name: "Neon Ghost #117",
    collection: "Digital Phantoms",
    creator: "0xCyber...",
    priceEth: 2.1,
    priceUsd: 5800,
    rarity: "Epic",
    lastSaleEth: 1.5,
    imageUrl: "/assets/nfts/neon-ghost.png",
    color: "#ec4899",
    size: 1.3
  },
  {
    id: "008",
    name: "Deep Sea Oracle #008",
    collection: "Abyssal Myths",
    creator: "0xOcean...",
    priceEth: 0.8,
    priceUsd: 2200,
    rarity: "Common",
    lastSaleEth: 0.5,
    imageUrl: "/assets/nfts/deep-sea-oracle.png",
    color: "#2563eb",
    size: 1.0
  },
  {
    id: "333",
    name: "Pixel Prophet #333",
    collection: "Retro Sages",
    creator: "0xPixel...",
    priceEth: 0.5,
    priceUsd: 1400,
    rarity: "Common",
    lastSaleEth: 0.4,
    imageUrl: "/assets/nfts/pixel-prophet.png",
    color: "#ca8a04",
    size: 1.0
  },
  {
    id: "021",
    name: "Chromatic Rift #021",
    collection: "Dimensional Anomalies",
    creator: "0xSpace...",
    priceEth: 5.0,
    priceUsd: 14000,
    rarity: "Legendary",
    lastSaleEth: 4.1,
    imageUrl: "/assets/nfts/chromatic-rift.png",
    color: "#db2777",
    size: 1.6
  },
  {
    id: "099",
    name: "Iron Familiar #099",
    collection: "Mechanical Beasts",
    creator: "0xGear...",
    priceEth: 1.5,
    priceUsd: 4200,
    rarity: "Rare",
    lastSaleEth: 1.2,
    imageUrl: "/assets/nfts/iron-familiar.png",
    color: "#b45309",
    size: 1.2
  },
  {
    id: "204",
    name: "Dream Shard #204",
    collection: "Shattered Realms",
    creator: "0xDream...",
    priceEth: 2.8,
    priceUsd: 7800,
    rarity: "Epic",
    lastSaleEth: 2.0,
    imageUrl: "/assets/nfts/dream-shard.png",
    color: "#3b82f6",
    size: 1.4
  },
  {
    id: "016",
    name: "Astral Fox #016",
    collection: "Constellation Creatures",
    creator: "0xStar...",
    priceEth: 3.5,
    priceUsd: 9800,
    rarity: "Epic",
    lastSaleEth: 2.9,
    imageUrl: "/assets/nfts/astral-fox.png",
    color: "#8b5cf6",
    size: 1.4
  },
  {
    id: "777",
    name: "Binary Bloom #777",
    collection: "Cyber Flora",
    creator: "0xCode...",
    priceEth: 0.9,
    priceUsd: 2500,
    rarity: "Common",
    lastSaleEth: 0.7,
    imageUrl: "/assets/nfts/binary-bloom.png",
    color: "#10b981",
    size: 1.1
  },
  {
    id: "011",
    name: "Temporal Wraith #011",
    collection: "Time Ghosts",
    creator: "0xTime...",
    priceEth: 6.2,
    priceUsd: 17300,
    rarity: "Legendary",
    lastSaleEth: 5.5,
    imageUrl: "/assets/nfts/temporal-wraith.png",
    color: "#64748b",
    size: 1.7
  },
  {
    id: "055",
    name: "Quantum Koi #055",
    collection: "Cosmic Fish",
    creator: "0xPond...",
    priceEth: 1.8,
    priceUsd: 5000,
    rarity: "Rare",
    lastSaleEth: 1.5,
    imageUrl: "/assets/nfts/quantum-koi.png",
    color: "#f43f5e",
    size: 1.3
  },
  {
    id: "003",
    name: "Ember Idol #003",
    collection: "Ancient Relics",
    creator: "0xFlame...",
    priceEth: 4.0,
    priceUsd: 11200,
    rarity: "Epic",
    lastSaleEth: 3.8,
    imageUrl: "/assets/nfts/ember-idol.png",
    color: "#ea580c",
    size: 1.5
  },
  {
    id: "044",
    name: "Fractured Moon #044",
    collection: "Celestial Bodies",
    creator: "0xLuna...",
    priceEth: 8.5,
    priceUsd: 23800,
    rarity: "Legendary",
    lastSaleEth: 7.0,
    imageUrl: "/assets/nfts/fractured-moon.png",
    color: "#eab308",
    size: 1.8
  },
  {
    id: "128",
    name: "Static Sage #128",
    collection: "Glitch Divines",
    creator: "0xNoise...",
    priceEth: 1.1,
    priceUsd: 3000,
    rarity: "Common",
    lastSaleEth: 0.9,
    imageUrl: "/assets/nfts/static-sage.png",
    color: "#94a3b8",
    size: 1.1
  }
];
