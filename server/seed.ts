import { db } from "./db";
import { protocols } from "@shared/schema";

const seedProtocols = [
  {
    name: "Aerodrome Finance",
    category: "DEX / AMM",
    tvl: 602000000,
    description: "The dominant liquidity hub on Base, built with ve(3,3) tokenomics. Features advanced liquidity management, flashblocks for 10x faster execution, and direct Coinbase integration.",
    website: "https://aerodrome.finance",
    chain: "Base",
    apy: 18.5,
    volume24h: 810000000,
    change24h: 4.2,
  },
  {
    name: "Seamless Protocol",
    category: "Lending",
    tvl: 80000000,
    description: "First native decentralized lending protocol on Base. Built on Morpho for greater flexibility with Integrated Liquidity Markets and automated yield strategies.",
    website: "https://seamlessprotocol.com",
    chain: "Base",
    apy: 8.3,
    volume24h: 15000000,
    change24h: 2.1,
  },
  {
    name: "Uniswap V3",
    category: "DEX / AMM",
    tvl: 350000000,
    description: "The most widely used decentralized exchange protocol, deployed on Base with concentrated liquidity positions for capital-efficient trading.",
    website: "https://app.uniswap.org",
    chain: "Base",
    apy: 12.7,
    volume24h: 520000000,
    change24h: 1.8,
  },
  {
    name: "Aave V3",
    category: "Lending",
    tvl: 290000000,
    description: "Leading decentralized lending and borrowing protocol with multi-collateral support, flash loans, and governance on Base.",
    website: "https://aave.com",
    chain: "Base",
    apy: 5.9,
    volume24h: 45000000,
    change24h: -0.5,
  },
  {
    name: "Compound III",
    category: "Lending",
    tvl: 180000000,
    description: "Next-generation lending protocol with a single-borrowable-asset design, enabling efficient and secure lending markets on Base.",
    website: "https://compound.finance",
    chain: "Base",
    apy: 4.8,
    volume24h: 28000000,
    change24h: 0.9,
  },
  {
    name: "Virtuals Protocol",
    category: "AI Agent",
    tvl: 45000000,
    description: "AI agent launchpad and tokenization platform on Base. Create, launch, and monetize autonomous AI agents with VIRTUAL token economics.",
    website: "https://virtuals.io",
    chain: "Base",
    volume24h: 32000000,
    change24h: 12.5,
  },
  {
    name: "Moonwell",
    category: "Lending",
    tvl: 220000000,
    description: "Open and decentralized lending protocol on Base offering competitive rates for lending and borrowing with a focus on user experience.",
    website: "https://moonwell.fi",
    chain: "Base",
    apy: 6.2,
    volume24h: 18000000,
    change24h: 1.3,
  },
  {
    name: "Extra Finance",
    category: "Yield",
    tvl: 95000000,
    description: "Leveraged yield farming protocol on Base. Maximize DeFi yields with up to 3x leverage on concentrated liquidity positions.",
    website: "https://extrafi.io",
    chain: "Base",
    apy: 24.5,
    volume24h: 8500000,
    change24h: 3.7,
  },
  {
    name: "Morpho",
    category: "Lending",
    tvl: 170000000,
    description: "Peer-to-peer lending optimizer that enhances capital efficiency. Matches lenders and borrowers directly for better rates on Base.",
    website: "https://morpho.org",
    chain: "Base",
    apy: 7.1,
    volume24h: 22000000,
    change24h: -1.2,
  },
  {
    name: "Limitless Exchange",
    category: "Prediction Market",
    tvl: 35000000,
    description: "Decentralized prediction market with hourly and daily markets, CLOB model for tight spreads, and Pyth oracle integration on Base.",
    website: "https://limitless.exchange",
    chain: "Base",
    volume24h: 55000000,
    change24h: 8.4,
  },
];

export async function seedDatabase() {
  const existing = await db.select().from(protocols);
  if (existing.length > 0) return;

  console.log("Seeding database with Base DeFi protocols...");
  for (const protocol of seedProtocols) {
    await db.insert(protocols).values(protocol);
  }
  console.log(`Seeded ${seedProtocols.length} protocols`);
}
