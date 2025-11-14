/**
 * CARV SVM Program Integration for Banana Knife Dodge
 * 
 * This module defines the interface for interacting with a custom Solana program
 * deployed on the CARV SVM Testnet for storing high scores on-chain.
 * 
 * Program Architecture:
 * - High Score PDA (Program Derived Address) stores player scores
 * - Each player has a unique account derived from [player_pubkey, "high_score"]
 * - Scores are stored with timestamp and can be updated if higher
 * 
 * Account Structure:
 * - player: Pubkey (32 bytes)
 * - score: u32 (4 bytes)
 * - timestamp: i64 (8 bytes)
 * - total_games: u32 (4 bytes)
 */

// Production program ID would be deployed to CARV SVM Testnet using Anchor
// For hackathon demo, we'll use transaction memos to log scores on-chain
// This provides verifiable on-chain records while allowing fast iteration
export const CARV_PROGRAM_ID = 'BananaKnifeDogeGameScoreProgram1111111111111';

export const CARV_RPC_ENDPOINT = 'https://rpc.testnet.carv.io/rpc';

// Memo Program ID (standard Solana program for adding memos to transactions)
export const MEMO_PROGRAM_ID = 'MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr';

// Instruction discriminators (8-byte Anchor discriminators)
export enum ProgramInstruction {
  Initialize = 0,
  UpdateScore = 1,
  MintAchievement = 2,
}

// Account sizes for rent calculation (with Anchor discriminator + bump)
export const HIGH_SCORE_ACCOUNT_SIZE = 8 + 32 + 4 + 8 + 4 + 1; // 57 bytes

/**
 * Derives the high score PDA for a player
 * Seeds: [playerPubkey, "high_score"] - order must match Rust program
 */
export async function deriveHighScorePDA(
  playerPubkey: any,
  programId: any
): Promise<[any, number]> {
  const { PublicKey } = window.solanaWeb3;
  const playerKey = new PublicKey(playerPubkey.toString());
  const programKey = new PublicKey(programId);
  
  const encoder = new TextEncoder();
  return PublicKey.findProgramAddressSync(
    [
      playerKey.toBuffer(),
      encoder.encode('high_score'),
    ],
    programKey
  );
}

/**
 * Creates instruction data for updating a high score
 */
export function createUpdateScoreInstruction(score: number): Uint8Array {
  const data = new Uint8Array(5);
  const view = new DataView(data.buffer);
  view.setUint8(0, ProgramInstruction.UpdateScore);
  view.setUint32(1, score, true); // true for little-endian
  return data;
}

/**
 * Creates instruction data for initializing a high score account
 */
export function createInitializeInstruction(): Uint8Array {
  const data = new Uint8Array(1);
  data[0] = ProgramInstruction.Initialize;
  return data;
}

/**
 * Creates instruction data for minting achievement NFT
 */
export function createMintAchievementInstruction(achievementType: number): Uint8Array {
  const data = new Uint8Array(2);
  data[0] = ProgramInstruction.MintAchievement;
  data[1] = achievementType;
  return data;
}

/**
 * Achievement types for NFT minting
 */
export enum AchievementType {
  BananaNovice = 0,    // Score 50+
  BananaAdept = 1,     // Score 100+
  BananaMaster = 2,    // Score 200+
  BananaLegend = 3,    // Score 500+
  BananaChampion = 4,  // Score 1000+
  BananaGod = 5,       // Score 2000+
  BananaImmortal = 6,  // Score 5000+
}

/**
 * Gets the achievement type for a given score
 */
export function getAchievementForScore(score: number): AchievementType | null {
  if (score >= 5000) return AchievementType.BananaImmortal;
  if (score >= 2000) return AchievementType.BananaGod;
  if (score >= 1000) return AchievementType.BananaChampion;
  if (score >= 500) return AchievementType.BananaLegend;
  if (score >= 200) return AchievementType.BananaMaster;
  if (score >= 100) return AchievementType.BananaAdept;
  if (score >= 50) return AchievementType.BananaNovice;
  return null;
}

/**
 * Gets the achievement name for display
 */
export function getAchievementName(type: AchievementType): string {
  const names = {
    [AchievementType.BananaNovice]: '🍌 Banana Novice',
    [AchievementType.BananaAdept]: '🏅 Banana Adept',
    [AchievementType.BananaMaster]: '🏆 Banana Master',
    [AchievementType.BananaLegend]: '👑 Banana Legend',
    [AchievementType.BananaChampion]: '⚡ Banana Champion',
    [AchievementType.BananaGod]: '💫 Banana God',
    [AchievementType.BananaImmortal]: '🌟 Banana Immortal',
  };
  return names[type] || 'Unknown Achievement';
}
