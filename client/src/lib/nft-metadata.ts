/**
 * NFT Metadata System for Banana Soul Achievement NFTs
 * 
 * This module defines the metadata structure for achievement NFTs
 * Compatible with Metaplex Token Metadata standard
 * 
 * Current Implementation: Metadata generation + on-chain memo logging
 * Future Upgrade: Full Metaplex Core minting with these metadata templates
 */

import { AchievementType, getAchievementName } from './carv-program';

/**
 * Metaplex-compatible NFT metadata structure
 */
export interface BananaSoulMetadata {
  name: string;
  symbol: string;
  description: string;
  image: string;
  seller_fee_basis_points: number;  // Required by Metaplex Token Metadata
  external_url?: string;
  collection?: {
    name: string;
    family: string;
  };
  attributes: Array<{
    trait_type: string;
    value: string | number;
  }>;
  properties: {
    files: Array<{
      uri: string;
      type: string;
    }>;
    category: string;
    creators: Array<{
      address: string;
      share: number;
    }>;
  };
}

/**
 * Achievement NFT metadata templates
 */
const ACHIEVEMENT_METADATA: Record<AchievementType, Partial<BananaSoulMetadata>> = {
  [AchievementType.BananaNovice]: {
    name: 'Banana Soul: Novice',
    symbol: 'BSOUL-N',
    description: 'Awarded to brave bananas who scored 50+ points in Banana Knife Dodge. Your journey into the knife-dodging arts has begun!',
    attributes: [
      { trait_type: 'Achievement Tier', value: 'Novice' },
      { trait_type: 'Minimum Score', value: 50 },
      { trait_type: 'Rarity', value: 'Common' },
      { trait_type: 'Game', value: 'Banana Knife Dodge' },
    ],
  },
  [AchievementType.BananaAdept]: {
    name: 'Banana Soul: Adept',
    symbol: 'BSOUL-A',
    description: 'Awarded to skilled bananas who scored 100+ points in Banana Knife Dodge. You have mastered the art of evasion!',
    attributes: [
      { trait_type: 'Achievement Tier', value: 'Adept' },
      { trait_type: 'Minimum Score', value: 100 },
      { trait_type: 'Rarity', value: 'Uncommon' },
      { trait_type: 'Game', value: 'Banana Knife Dodge' },
    ],
  },
  [AchievementType.BananaMaster]: {
    name: 'Banana Soul: Master',
    symbol: 'BSOUL-M',
    description: 'Awarded to elite bananas who scored 200+ points in Banana Knife Dodge. Your reflexes are legendary!',
    attributes: [
      { trait_type: 'Achievement Tier', value: 'Master' },
      { trait_type: 'Minimum Score', value: 200 },
      { trait_type: 'Rarity', value: 'Rare' },
      { trait_type: 'Game', value: 'Banana Knife Dodge' },
    ],
  },
  [AchievementType.BananaLegend]: {
    name: 'Banana Soul: Legend',
    symbol: 'BSOUL-L',
    description: 'Awarded to legendary bananas who scored 500+ points in Banana Knife Dodge. You are immortalized in the halls of banana greatness!',
    attributes: [
      { trait_type: 'Achievement Tier', value: 'Legend' },
      { trait_type: 'Minimum Score', value: 500 },
      { trait_type: 'Rarity', value: 'Legendary' },
      { trait_type: 'Game', value: 'Banana Knife Dodge' },
    ],
  },
  [AchievementType.BananaChampion]: {
    name: 'Banana Soul: Champion',
    symbol: 'BSOUL-C',
    description: 'Awarded to unstoppable bananas who scored 1,000+ points in Banana Knife Dodge. Few can withstand this barrage of knives!',
    attributes: [
      { trait_type: 'Achievement Tier', value: 'Champion' },
      { trait_type: 'Minimum Score', value: 1000 },
      { trait_type: 'Rarity', value: 'Mythic' },
      { trait_type: 'Game', value: 'Banana Knife Dodge' },
    ],
  },
  [AchievementType.BananaGod]: {
    name: 'Banana Soul: God',
    symbol: 'BSOUL-G',
    description: 'Awarded to divine bananas who scored 2,000+ points in Banana Knife Dodge. You bend space-time to dodge blades.',
    attributes: [
      { trait_type: 'Achievement Tier', value: 'God' },
      { trait_type: 'Minimum Score', value: 2000 },
      { trait_type: 'Rarity', value: 'Divine' },
      { trait_type: 'Game', value: 'Banana Knife Dodge' },
    ],
  },
  [AchievementType.BananaImmortal]: {
    name: 'Banana Soul: Immortal',
    symbol: 'BSOUL-I',
    description: 'Awarded to immortal bananas who scored 5,000+ points in Banana Knife Dodge. Legends whisper of your reflexes.',
    attributes: [
      { trait_type: 'Achievement Tier', value: 'Immortal' },
      { trait_type: 'Minimum Score', value: 5000 },
      { trait_type: 'Rarity', value: 'Transcendent' },
      { trait_type: 'Game', value: 'Banana Knife Dodge' },
    ],
  },
};

/**
 * Generates complete NFT metadata for an achievement
 */
export function generateBananaSoulMetadata(
  achievementType: AchievementType,
  playerWallet: string,
  actualScore: number,
  timestamp: number
): BananaSoulMetadata {
  const template = ACHIEVEMENT_METADATA[achievementType];
  const achievementName = getAchievementName(achievementType);

  // Image URIs (placeholder - in production these would be on Arweave/IPFS)
  const imageUris: Record<AchievementType, string> = {
    [AchievementType.BananaNovice]: '/assets/nft/banana-soul-novice.png',
    [AchievementType.BananaAdept]: '/assets/nft/banana-soul-adept.png',
    [AchievementType.BananaMaster]: '/assets/nft/banana-soul-master.png',
    [AchievementType.BananaLegend]: '/assets/nft/banana-soul-legend.png',
    [AchievementType.BananaChampion]: '/assets/nft/banana-soul-champion.png',
    [AchievementType.BananaGod]: '/assets/nft/banana-soul-god.png',
    [AchievementType.BananaImmortal]: '/assets/nft/banana-soul-immortal.png',
  };

  if (!template) {
    console.warn('Unknown achievement type for metadata, using fallback template:', achievementType);
  }

  const resolvedTemplate = template ?? {
    name: `Banana Soul: ${achievementName.replace(/^[^A-Za-z]+/, '').trim() || 'Champion'}`,
    symbol: 'BSOUL',
    description: `Unlocked ${achievementName} by scoring ${actualScore} points in Banana Knife Dodge.`,
    attributes: [
      { trait_type: 'Achievement Tier', value: achievementName },
      { trait_type: 'Minimum Score', value: actualScore },
      { trait_type: 'Rarity', value: 'Unknown' },
      { trait_type: 'Game', value: 'Banana Knife Dodge' },
    ],
  };

  const imageUri =
    imageUris[achievementType] ??
    '/assets/nft/banana-soul-legend.png';

  return {
    name: resolvedTemplate.name!,
    symbol: resolvedTemplate.symbol!,
    description: resolvedTemplate.description!,
    image: imageUri,
    seller_fee_basis_points: 0, // 0% royalty for achievement NFTs
    external_url: 'https://banana-knife-dodge.carv.io', // Placeholder
    collection: {
      name: BANANA_SOUL_COLLECTION.name,
      family: BANANA_SOUL_COLLECTION.family,
    },
    attributes: [
      ...resolvedTemplate.attributes!,
      { trait_type: 'Actual Score', value: actualScore },
      { trait_type: 'Earned Date', value: new Date(timestamp).toISOString().split('T')[0] },
      { trait_type: 'Player', value: `${playerWallet.slice(0, 4)}...${playerWallet.slice(-4)}` },
    ],
    properties: {
      files: [
        {
          uri: imageUris[achievementType],
          type: 'image/png',
        },
      ],
      category: 'image',
      creators: [
        {
          address: playerWallet, // Player receives creator status
          share: 100,
        },
      ],
    },
  };
}

/**
 * NFT Collection Information
 */
export const BANANA_SOUL_COLLECTION = {
  name: 'Banana Souls',
  symbol: 'BSOUL',
  description: 'On-chain achievement NFTs for Banana Knife Dodge players on CARV SVM. Each Soul represents a milestone in your banana warrior journey.',
  image: '/assets/nft/banana-soul-collection.png',
  external_url: 'https://banana-knife-dodge.carv.io',
  family: 'Banana Knife Dodge',
};

/**
 * Rarity distribution for marketplace display
 */
export const RARITY_STATS = {
  Common: { tier: 'Novice', estimatedSupply: 10000 },
  Uncommon: { tier: 'Adept', estimatedSupply: 5000 },
  Rare: { tier: 'Master', estimatedSupply: 1000 },
  Legendary: { tier: 'Legend', estimatedSupply: 100 },
};

/**
 * Validates NFT metadata against Metaplex standard
 */
export function validateMetadata(metadata: BananaSoulMetadata): boolean {
  return !!(
    metadata.name &&
    metadata.symbol &&
    metadata.description &&
    metadata.image &&
    metadata.seller_fee_basis_points !== undefined &&
    metadata.attributes &&
    metadata.attributes.length > 0 &&
    metadata.collection &&
    metadata.collection.name &&
    metadata.collection.family &&
    metadata.properties &&
    metadata.properties.creators &&
    metadata.properties.creators.length > 0
  );
}

/**
 * Generates a unique token ID for an achievement NFT
 */
export function generateTokenId(
  achievementType: AchievementType,
  playerWallet: string,
  timestamp: number
): string {
  // Format: BSOUL-{TYPE}-{WALLET_SHORT}-{TIMESTAMP}
  const typeCode = achievementType.toString().padStart(2, '0');
  const walletShort = playerWallet.slice(0, 8);
  const timestampHex = timestamp.toString(16);
  
  return `BSOUL-${typeCode}-${walletShort}-${timestampHex}`;
}

/**
 * Calculates estimated market value based on rarity
 * (For display/gamification purposes)
 */
export function getEstimatedValue(achievementType: AchievementType): number {
  const values = {
    [AchievementType.BananaNovice]: 0.1,    // 0.1 SOL
    [AchievementType.BananaAdept]: 0.25,    // 0.25 SOL
    [AchievementType.BananaMaster]: 0.5,    // 0.5 SOL
    [AchievementType.BananaLegend]: 1.0,    // 1.0 SOL
    [AchievementType.BananaChampion]: 1.5,  // 1.5 SOL
    [AchievementType.BananaGod]: 2.5,       // 2.5 SOL
    [AchievementType.BananaImmortal]: 5.0,  // 5.0 SOL
  };
  return values[achievementType] ?? 0;
}
