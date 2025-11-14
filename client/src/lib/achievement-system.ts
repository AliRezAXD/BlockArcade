/**
 * Achievement/Badge System for Banana Knife Dodge
 * Tracks score, coin, games played, and cumulative points achievements
 */

import { AchievementType as ScoreAchievement } from './carv-program';

// Coin collection achievements
export enum CoinAchievement {
  CoinCollector = 'CoinCollector',
  CoinHunter = 'CoinHunter',
  CoinMaster = 'CoinMaster',
  CoinLegend = 'CoinLegend',
  CoinKing = 'CoinKing',
  CoinEmperor = 'CoinEmperor',
  CoinGod = 'CoinGod',
}

// Games played achievements
export enum GamesPlayedAchievement {
  FirstSteps = 'FirstSteps',
  GettingStarted = 'GettingStarted',
  Dedicated = 'Dedicated',
  Committed = 'Committed',
  Veteran = 'Veteran',
  Elite = 'Elite',
  Legend = 'Legend',
}

// Cumulative points achievements
export enum CumulativePointsAchievement {
  PointsCollector = 'PointsCollector',
  PointsAccumulator = 'PointsAccumulator',
  PointsMaster = 'PointsMaster',
  PointsLegend = 'PointsLegend',
  PointsKing = 'PointsKing',
  PointsEmperor = 'PointsEmperor',
  PointsGod = 'PointsGod',
}

export type Achievement = ScoreAchievement | CoinAchievement | GamesPlayedAchievement | CumulativePointsAchievement;

export interface BadgeData {
  id: string;
  type: 'score' | 'coin' | 'games' | 'cumulative';
  achievement: Achievement;
  name: string;
  description: string;
  icon: string;
  threshold: number;
  unlocked: boolean;
  unlockedAt?: number; // timestamp
  minted?: boolean;
  mintSignature?: string;
}

const SCORE_BADGES: Omit<BadgeData, 'unlocked'>[] = [
  {
    id: 'score_novice',
    type: 'score',
    achievement: ScoreAchievement.BananaNovice,
    name: 'Banana Novice',
    description: 'Score 100+ points in a single game',
    icon: '🍌',
    threshold: 100,
  },
  {
    id: 'score_adept',
    type: 'score',
    achievement: ScoreAchievement.BananaAdept,
    name: 'Banana Adept',
    description: 'Score 200+ points in a single game',
    icon: '🎯',
    threshold: 200,
  },
  {
    id: 'score_master',
    type: 'score',
    achievement: ScoreAchievement.BananaMaster,
    name: 'Banana Master',
    description: 'Score 400+ points in a single game',
    icon: '👑',
    threshold: 400,
  },
  {
    id: 'score_legend',
    type: 'score',
    achievement: ScoreAchievement.BananaLegend,
    name: 'Banana Legend',
    description: 'Score 800+ points in a single game',
    icon: '🏆',
    threshold: 800,
  },
  {
    id: 'score_champion',
    type: 'score',
    achievement: ScoreAchievement.BananaChampion,
    name: 'Banana Champion',
    description: 'Score 1500+ points in a single game',
    icon: '⚡',
    threshold: 1500,
  },
  {
    id: 'score_god',
    type: 'score',
    achievement: ScoreAchievement.BananaGod,
    name: 'Banana God',
    description: 'Score 3000+ points in a single game',
    icon: '💫',
    threshold: 3000,
  },
  {
    id: 'score_immortal',
    type: 'score',
    achievement: ScoreAchievement.BananaImmortal,
    name: 'Banana Immortal',
    description: 'Score 7500+ points in a single game',
    icon: '🌟',
    threshold: 7500,
  },
];

const COIN_BADGES: Omit<BadgeData, 'unlocked'>[] = [
  {
    id: 'coin_collector',
    type: 'coin',
    achievement: CoinAchievement.CoinCollector,
    name: 'Coin Collector',
    description: 'Collect 10 coins in a single game',
    icon: '🪙',
    threshold: 10,
  },
  {
    id: 'coin_hunter',
    type: 'coin',
    achievement: CoinAchievement.CoinHunter,
    name: 'Coin Hunter',
    description: 'Collect 25 coins in a single game',
    icon: '💰',
    threshold: 25,
  },
  {
    id: 'coin_master',
    type: 'coin',
    achievement: CoinAchievement.CoinMaster,
    name: 'Coin Master',
    description: 'Collect 50 coins in a single game',
    icon: '💎',
    threshold: 50,
  },
  {
    id: 'coin_legend',
    type: 'coin',
    achievement: CoinAchievement.CoinLegend,
    name: 'Coin Legend',
    description: 'Collect 100 coins in a single game',
    icon: '⭐',
    threshold: 100,
  },
  {
    id: 'coin_king',
    type: 'coin',
    achievement: CoinAchievement.CoinKing,
    name: 'Coin King',
    description: 'Collect 200 coins in a single game',
    icon: '👑',
    threshold: 200,
  },
  {
    id: 'coin_emperor',
    type: 'coin',
    achievement: CoinAchievement.CoinEmperor,
    name: 'Coin Emperor',
    description: 'Collect 500 coins in a single game',
    icon: '💫',
    threshold: 500,
  },
  {
    id: 'coin_god',
    type: 'coin',
    achievement: CoinAchievement.CoinGod,
    name: 'Coin God',
    description: 'Collect 1000 coins in a single game',
    icon: '✨',
    threshold: 1000,
  },
];

const GAMES_PLAYED_BADGES: Omit<BadgeData, 'unlocked'>[] = [
  {
    id: 'games_first',
    type: 'games',
    achievement: GamesPlayedAchievement.FirstSteps,
    name: 'First Steps',
    description: 'Play 5 games',
    icon: '👣',
    threshold: 5,
  },
  {
    id: 'games_started',
    type: 'games',
    achievement: GamesPlayedAchievement.GettingStarted,
    name: 'Getting Started',
    description: 'Play 10 games',
    icon: '🎮',
    threshold: 10,
  },
  {
    id: 'games_dedicated',
    type: 'games',
    achievement: GamesPlayedAchievement.Dedicated,
    name: 'Dedicated Player',
    description: 'Play 25 games',
    icon: '🎯',
    threshold: 25,
  },
  {
    id: 'games_committed',
    type: 'games',
    achievement: GamesPlayedAchievement.Committed,
    name: 'Committed',
    description: 'Play 50 games',
    icon: '🔥',
    threshold: 50,
  },
  {
    id: 'games_veteran',
    type: 'games',
    achievement: GamesPlayedAchievement.Veteran,
    name: 'Veteran',
    description: 'Play 100 games',
    icon: '⚔️',
    threshold: 100,
  },
  {
    id: 'games_elite',
    type: 'games',
    achievement: GamesPlayedAchievement.Elite,
    name: 'Elite Player',
    description: 'Play 250 games',
    icon: '🏅',
    threshold: 250,
  },
  {
    id: 'games_legend',
    type: 'games',
    achievement: GamesPlayedAchievement.Legend,
    name: 'Legend',
    description: 'Play 500 games',
    icon: '🌟',
    threshold: 500,
  },
];

const CUMULATIVE_POINTS_BADGES: Omit<BadgeData, 'unlocked'>[] = [
  {
    id: 'cumulative_collector',
    type: 'cumulative',
    achievement: CumulativePointsAchievement.PointsCollector,
    name: 'Points Collector',
    description: 'Earn 1000 total points',
    icon: '📊',
    threshold: 1000,
  },
  {
    id: 'cumulative_accumulator',
    type: 'cumulative',
    achievement: CumulativePointsAchievement.PointsAccumulator,
    name: 'Points Accumulator',
    description: 'Earn 5000 total points',
    icon: '📈',
    threshold: 5000,
  },
  {
    id: 'cumulative_master',
    type: 'cumulative',
    achievement: CumulativePointsAchievement.PointsMaster,
    name: 'Points Master',
    description: 'Earn 10000 total points',
    icon: '💯',
    threshold: 10000,
  },
  {
    id: 'cumulative_legend',
    type: 'cumulative',
    achievement: CumulativePointsAchievement.PointsLegend,
    name: 'Points Legend',
    description: 'Earn 25000 total points',
    icon: '🔥',
    threshold: 25000,
  },
  {
    id: 'cumulative_king',
    type: 'cumulative',
    achievement: CumulativePointsAchievement.PointsKing,
    name: 'Points King',
    description: 'Earn 50000 total points',
    icon: '👑',
    threshold: 50000,
  },
  {
    id: 'cumulative_emperor',
    type: 'cumulative',
    achievement: CumulativePointsAchievement.PointsEmperor,
    name: 'Points Emperor',
    description: 'Earn 100000 total points',
    icon: '💎',
    threshold: 100000,
  },
  {
    id: 'cumulative_god',
    type: 'cumulative',
    achievement: CumulativePointsAchievement.PointsGod,
    name: 'Points God',
    description: 'Earn 250000 total points',
    icon: '⭐',
    threshold: 250000,
  },
];

export const ALL_BADGES = [...SCORE_BADGES, ...COIN_BADGES, ...GAMES_PLAYED_BADGES, ...CUMULATIVE_POINTS_BADGES];

/**
 * Get all badges for a wallet
 */
export function getBadgesForWallet(walletAddress: string): BadgeData[] {
  const storageKey = `badges_${walletAddress}`;
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const oldBadges = JSON.parse(stored);
      
      // Merge with new badges to ensure all badges are present
      const allBadges = ALL_BADGES.map(newBadge => {
        const existingBadge = oldBadges.find((b: BadgeData) => b.id === newBadge.id);
        if (existingBadge) {
          return existingBadge;
        }
        return {
          ...newBadge,
          unlocked: false,
        };
      });
      
      // Save back to ensure new badges are persisted
      saveBadgesForWallet(walletAddress, allBadges);
      return allBadges;
    }
  } catch (error) {
    console.error('Failed to load badges:', error);
  }
  
  // Initialize with all badges unlocked=false
  return ALL_BADGES.map(badge => ({
    ...badge,
    unlocked: false,
  }));
}

/**
 * Save badges for a wallet
 */
export function saveBadgesForWallet(walletAddress: string, badges: BadgeData[]): void {
  const storageKey = `badges_${walletAddress}`;
  try {
    localStorage.setItem(storageKey, JSON.stringify(badges));
    console.log('✅ Badges saved for wallet:', walletAddress);
  } catch (error) {
    console.error('❌ Failed to save badges:', error);
  }
}

/**
 * Check if a badge should be unlocked based on score
 */
export function checkScoreAchievements(score: number, walletAddress: string): BadgeData[] {
  const badges = getBadgesForWallet(walletAddress);
  const newlyUnlocked: BadgeData[] = [];
  
  badges.forEach(badge => {
    if (badge.type === 'score' && !badge.unlocked && score >= badge.threshold) {
      badge.unlocked = true;
      badge.unlockedAt = Date.now();
      newlyUnlocked.push(badge);
    }
  });
  
  if (newlyUnlocked.length > 0) {
    saveBadgesForWallet(walletAddress, badges);
  }
  
  return newlyUnlocked;
}

/**
 * Check if a badge should be unlocked based on coins
 */
export function checkCoinAchievements(coins: number, walletAddress: string): BadgeData[] {
  const badges = getBadgesForWallet(walletAddress);
  const newlyUnlocked: BadgeData[] = [];
  
  badges.forEach(badge => {
    if (badge.type === 'coin' && !badge.unlocked && coins >= badge.threshold) {
      badge.unlocked = true;
      badge.unlockedAt = Date.now();
      newlyUnlocked.push(badge);
    }
  });
  
  if (newlyUnlocked.length > 0) {
    saveBadgesForWallet(walletAddress, badges);
  }
  
  return newlyUnlocked;
}

/**
 * Check if a badge should be unlocked based on games played
 */
export function checkGamesPlayedAchievements(gamesPlayed: number, walletAddress: string): BadgeData[] {
  const badges = getBadgesForWallet(walletAddress);
  const newlyUnlocked: BadgeData[] = [];
  
  badges.forEach(badge => {
    if (badge.type === 'games' && !badge.unlocked && gamesPlayed >= badge.threshold) {
      badge.unlocked = true;
      badge.unlockedAt = Date.now();
      newlyUnlocked.push(badge);
    }
  });
  
  if (newlyUnlocked.length > 0) {
    saveBadgesForWallet(walletAddress, badges);
  }
  
  return newlyUnlocked;
}

/**
 * Check if a badge should be unlocked based on cumulative points
 */
export function checkCumulativePointsAchievements(cumulativePoints: number, walletAddress: string): BadgeData[] {
  const badges = getBadgesForWallet(walletAddress);
  const newlyUnlocked: BadgeData[] = [];
  
  badges.forEach(badge => {
    if (badge.type === 'cumulative' && !badge.unlocked && cumulativePoints >= badge.threshold) {
      badge.unlocked = true;
      badge.unlockedAt = Date.now();
      newlyUnlocked.push(badge);
    }
  });
  
  if (newlyUnlocked.length > 0) {
    saveBadgesForWallet(walletAddress, badges);
  }
  
  return newlyUnlocked;
}

/**
 * Mark a badge as minted
 */
export function markBadgeAsMinted(
  badgeId: string,
  walletAddress: string,
  signature: string
): void {
  const badges = getBadgesForWallet(walletAddress);
  const badge = badges.find(b => b.id === badgeId);
  
  if (badge) {
    badge.minted = true;
    badge.mintSignature = signature;
    saveBadgesForWallet(walletAddress, badges);
    console.log('✅ Badge marked as minted:', badgeId, signature);
  }
}

/**
 * Get unlocked badges count
 */
export function getUnlockedBadgesCount(walletAddress: string): number {
  const badges = getBadgesForWallet(walletAddress);
  return badges.filter(b => b.unlocked).length;
}

/**
 * Get unminted badges count
 */
export function getUnmintedBadgesCount(walletAddress: string): number {
  const badges = getBadgesForWallet(walletAddress);
  return badges.filter(b => b.unlocked && !b.minted).length;
}
