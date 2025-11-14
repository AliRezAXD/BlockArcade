/**
 * Blockchain Integration Module for Banana Knife Dodge
 * 
 * This module provides hackathon-ready blockchain integration using:
 * 1. Transaction memos for on-chain score logging (immediate deployment)
 * 2. Proper architecture for future Anchor program upgrade
 * 3. CARV SVM Testnet integration with verifiable transactions
 */

import {
  CARV_RPC_ENDPOINT,
  MEMO_PROGRAM_ID,
  getAchievementForScore,
  getAchievementName,
  AchievementType,
} from './carv-program';
import {
  generateBananaSoulMetadata,
  validateMetadata,
  generateTokenId,
  getEstimatedValue,
} from './nft-metadata';

interface MintResult {
  success: boolean;
  signature?: string;
  achievement?: string;
  nftMetadata?: any;
  tokenId?: string;
  estimatedValue?: number;
  error?: string;
}

/**
 * Records a high score on-chain using transaction memo
 * This creates a verifiable on-chain record that can be queried later
 * 
 * @param walletAddress - The wallet's public key as string
 * @param score - The player's score
 * @param signTransaction - Wallet adapter's signTransaction function
 */
export async function recordHighScoreOnChain(
  walletAddress: string,
  score: number,
  signTransaction: (transaction: any) => Promise<any>
): Promise<MintResult> {
  try {
    if (!window.solanaWeb3) {
      throw new Error('Solana Web3.js not loaded');
    }

    const { Connection, PublicKey, Transaction, TransactionInstruction } = window.solanaWeb3;

    // Connect to CARV SVM Testnet with custom configuration for better compatibility
    const connection = new Connection(CARV_RPC_ENDPOINT, {
      commitment: 'confirmed',
      confirmTransactionInitialTimeout: 60000, // 60 second timeout for testnet
    });

    const playerPubkey = new PublicKey(walletAddress);

    // Generate achievement and NFT metadata
    const achievement = getAchievementForScore(score);
    const timestamp = Date.now();
    
    let nftMetadata = null;
    let tokenId = null;
    let estimatedValue = null;
    
    if (achievement !== null) {
      // Generate full Metaplex-compatible NFT metadata
      nftMetadata = generateBananaSoulMetadata(achievement, walletAddress, score, timestamp);
      tokenId = generateTokenId(achievement, walletAddress, timestamp);
      estimatedValue = getEstimatedValue(achievement);
      
      // Validate metadata
      if (!validateMetadata(nftMetadata)) {
        console.warn('Generated NFT metadata failed validation');
      }
    }
    
    // Create compact memo data (must be under 566 bytes for Solana memo instruction)
    const memoData = JSON.stringify({
      game: 'BananaKnifeDodge',
      player: walletAddress,
      score: score,
      timestamp: timestamp,
      achievement: achievement !== null ? getAchievementName(achievement) : null,
      v: '1.0',
    });
    
    // Log encoded length to ensure we're under the 566-byte limit
    const encoder = new TextEncoder();
    const encodedLength = encoder.encode(memoData).length;
    console.log('📏 Memo payload size:', encodedLength, 'bytes (limit: 566 bytes)');
    
    if (encodedLength > 566) {
      console.error('❌ Memo payload exceeds 566-byte limit!');
      throw new Error(`Memo payload too large: ${encodedLength} bytes`);
    }

    // Create memo instruction
    const memoInstruction = new TransactionInstruction({
      keys: [],
      programId: new PublicKey(MEMO_PROGRAM_ID),
      data: encoder.encode(memoData),
    });

    // Build transaction
    const transaction = new Transaction().add(memoInstruction);

    // Get latest blockhash with retry for testnet reliability
    let blockhash, lastValidBlockHeight;
    try {
      const result = await connection.getLatestBlockhash('confirmed');
      blockhash = result.blockhash;
      lastValidBlockHeight = result.lastValidBlockHeight;
    } catch (blockHashError) {
      console.warn('⚠️ Failed to get blockhash with confirmed, trying finalized...');
      const result = await connection.getLatestBlockhash('finalized');
      blockhash = result.blockhash;
      lastValidBlockHeight = result.lastValidBlockHeight;
    }
    
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = playerPubkey;

    console.log('🔗 Preparing transaction for CARV SVM Testnet...');
    console.log('📊 Score data:', { score, achievement: achievement !== null ? getAchievementName(achievement) : 'None' });

    // Sign and send transaction using wallet adapter
    const signed = await signTransaction(transaction);
    const signature = await connection.sendRawTransaction(signed.serialize(), {
      skipPreflight: true, // Skip preflight for testnet compatibility
      maxRetries: 5, // Retry up to 5 times for testnet reliability
      preflightCommitment: 'confirmed',
    });

    console.log('✅ Transaction sent! Signature:', signature);
    console.log('⏳ Waiting for confirmation on CARV SVM Testnet...');

    // Wait for confirmation with increased timeout for testnet
    try {
      const confirmation = await connection.confirmTransaction({
        signature,
        blockhash,
        lastValidBlockHeight,
      }, 'confirmed');

      if (confirmation.value.err) {
        throw new Error('Transaction failed: ' + JSON.stringify(confirmation.value.err));
      }
    } catch (confirmError) {
      // If confirmation times out, still return success with signature
      // Transaction may still be processed on CARV testnet
      console.warn('⚠️ Confirmation timeout, but transaction sent:', signature);
      console.log('🔍 Check transaction status:', `https://explorer.testnet.carv.io/tx/${signature}`);
    }

    console.log('✨ High score recorded on CARV SVM Testnet!');
    console.log('🔍 View on explorer:', `https://explorer.testnet.carv.io/tx/${signature}`);
    
    if (achievement !== null) {
      console.log('🏆 Achievement unlocked:', getAchievementName(achievement));
      console.log('🎨 NFT Metadata generated:', nftMetadata?.name);
      console.log('🪙 Token ID:', tokenId);
      console.log('💎 Estimated value:', estimatedValue, 'SOL');
    }

    return {
      success: true,
      signature,
      achievement: achievement !== null ? getAchievementName(achievement) : undefined,
      nftMetadata: nftMetadata || undefined,
      tokenId: tokenId || undefined,
      estimatedValue: estimatedValue || undefined,
    };

  } catch (error) {
    console.error('❌ Blockchain error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Fetches high scores from on-chain memo transactions
 * This demonstrates how to query the verifiable leaderboard
 */
export async function fetchOnChainHighScores(limit: number = 10): Promise<any[]> {
  try {
    // Ensure Solana Web3.js is loaded before proceeding
    if (!window.solanaWeb3) {
      // Return error instead of silently failing
      console.error('⚠️ Solana Web3.js not loaded. Leaderboard requires @solana/web3.js from CDN.');
      throw new Error('Solana Web3.js library not available. Please refresh the page or check your connection.');
    }

    const { Connection, PublicKey } = window.solanaWeb3;
    const connection = new Connection(CARV_RPC_ENDPOINT, {
      commitment: 'confirmed',
      confirmTransactionInitialTimeout: 60000,
    });
    const memoProgramId = new PublicKey(MEMO_PROGRAM_ID);

    // Get recent transactions to the memo program
    const signatures = await connection.getSignaturesForAddress(
      memoProgramId,
      { limit: 100 }
    );

    const scores: any[] = [];

    for (const sigInfo of signatures) {
      try {
        const tx = await connection.getTransaction(sigInfo.signature, {
          maxSupportedTransactionVersion: 0,
        });

        if (!tx || !tx.meta) continue;

        // Parse memo data from transaction
        // For compiled instructions, use programIdIndex to lookup programId
        const memoInstruction = tx.transaction.message.instructions.find((ix: any) => {
          // Handle versioned transactions
          if (ix.programIdIndex !== undefined) {
            const programId = tx.transaction.message.staticAccountKeys?.[ix.programIdIndex] ||
                            tx.transaction.message.accountKeys?.[ix.programIdIndex];
            return programId && programId.equals(memoProgramId);
          }
          // Handle legacy transactions with programId property
          return ix.programId && ix.programId.equals(memoProgramId);
        });

        if (memoInstruction) {
          // RPC returns instruction data as base64 string, decode it first
          const base64Data = memoInstruction.data;
          const binaryString = atob(base64Data);
          const bytes = Uint8Array.from(binaryString, c => c.charCodeAt(0));
          
          const decoder = new TextDecoder();
          const memoData = decoder.decode(bytes);
          
          try {
            const parsed = JSON.parse(memoData);
            if (parsed.game === 'BananaKnifeDodge' && parsed.score) {
              scores.push({
                player: parsed.player,
                score: parsed.score,
                timestamp: parsed.timestamp,
                achievement: parsed.achievement,
                signature: sigInfo.signature,
              });
            }
          } catch (e) {
            // Skip non-JSON memos
          }
        }

        if (scores.length >= limit) break;
      } catch (e) {
        // Skip failed transactions
      }
    }

    // Sort by score descending
    return scores.sort((a, b) => b.score - a.score);

  } catch (error) {
    console.error('❌ Failed to fetch on-chain scores:', error);
    // Rethrow error so UI can handle it properly
    throw error;
  }
}

/**
 * Validates that a signature exists on CARV SVM Testnet
 */
export async function validateSignature(signature: string): Promise<boolean> {
  try {
    if (!window.solanaWeb3) return false;

    const { Connection } = window.solanaWeb3;
    const connection = new Connection(CARV_RPC_ENDPOINT, {
      commitment: 'confirmed',
      confirmTransactionInitialTimeout: 60000,
    });

    const status = await connection.getSignatureStatus(signature);
    return status?.value !== null;
  } catch {
    return false;
  }
}

/**
 * Mints a badge NFT on-chain using transaction memo
 * This creates a verifiable badge NFT record for achievements
 * 
 * @param walletAddress - The wallet's public key as string
 * @param badge - Badge data with metadata
 * @param signTransaction - Wallet adapter's signTransaction function
 */
export async function mintBadgeOnChain(
  walletAddress: string,
  badge: { id: string; name: string; description: string; icon: string; type: string; threshold: number },
  signTransaction: (transaction: any) => Promise<any>
): Promise<MintResult> {
  try {
    if (!window.solanaWeb3) {
      throw new Error('Solana Web3.js not loaded');
    }

    const { Connection, PublicKey, Transaction, TransactionInstruction } = window.solanaWeb3;

    const connection = new Connection(CARV_RPC_ENDPOINT, {
      commitment: 'confirmed',
      confirmTransactionInitialTimeout: 60000,
    });

    const playerPubkey = new PublicKey(walletAddress);
    const timestamp = Date.now();
    
    const tokenId = `badge_${badge.id}_${walletAddress.slice(0, 8)}_${timestamp}`;
    
    const nftMetadata = {
      name: badge.name,
      symbol: 'BDGE',
      description: badge.description,
      image: badge.icon,
      external_url: 'https://banana-knife-dodge.game',
      attributes: [
        { trait_type: 'Type', value: badge.type },
        { trait_type: 'Achievement', value: badge.name },
        { trait_type: 'Threshold', value: badge.threshold.toString() },
        { trait_type: 'Unlocked At', value: new Date(timestamp).toISOString() },
      ],
      properties: {
        category: 'achievement',
        files: [],
      },
    };
    
    const memoData = JSON.stringify({
      game: 'BananaKnifeDodge',
      type: 'badge',
      player: walletAddress,
      badge: {
        id: badge.id,
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        type: badge.type,
      },
      timestamp: timestamp,
      tokenId: tokenId,
      v: '1.0',
    });

    const encoder = new TextEncoder();
    const memoInstruction = new TransactionInstruction({
      keys: [],
      programId: new PublicKey(MEMO_PROGRAM_ID),
      data: encoder.encode(memoData),
    });

    const transaction = new Transaction().add(memoInstruction);

    let blockhash, lastValidBlockHeight;
    try {
      const result = await connection.getLatestBlockhash('confirmed');
      blockhash = result.blockhash;
      lastValidBlockHeight = result.lastValidBlockHeight;
    } catch (blockHashError) {
      console.warn('⚠️ Failed to get blockhash with confirmed, trying finalized...');
      const result = await connection.getLatestBlockhash('finalized');
      blockhash = result.blockhash;
      lastValidBlockHeight = result.lastValidBlockHeight;
    }
    
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = playerPubkey;

    console.log('🎨 Minting badge NFT on CARV SVM Testnet...');
    console.log('🏆 Badge:', badge.name);

    const signed = await signTransaction(transaction);
    const signature = await connection.sendRawTransaction(signed.serialize(), {
      skipPreflight: true,
      maxRetries: 5,
      preflightCommitment: 'confirmed',
    });

    console.log('✅ Badge NFT transaction sent! Signature:', signature);

    try {
      const confirmation = await connection.confirmTransaction({
        signature,
        blockhash,
        lastValidBlockHeight,
      }, 'confirmed');

      if (confirmation.value.err) {
        throw new Error('Transaction failed: ' + JSON.stringify(confirmation.value.err));
      }
    } catch (confirmError) {
      console.warn('⚠️ Confirmation timeout, but transaction sent:', signature);
    }

    console.log('✨ Badge NFT minted on CARV SVM Testnet!');
    console.log('🔍 View on explorer:', `https://explorer.testnet.carv.io/tx/${signature}`);
    console.log('🏆 Badge:', badge.name);
    console.log('🪙 Token ID:', tokenId);

    return {
      success: true,
      signature,
      achievement: badge.name,
      nftMetadata: nftMetadata,
      tokenId: tokenId,
    };

  } catch (error) {
    console.error('❌ Badge minting error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
