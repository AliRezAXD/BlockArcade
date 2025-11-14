/**
 * Blockchain-based Referral Tracking for Cross-Browser Support
 * 
 * Uses CARV SVM Testnet transaction memos to store referral data on-chain.
 * This enables referral counts to be tracked globally across all browsers.
 */

import { CARV_RPC_ENDPOINT, MEMO_PROGRAM_ID } from './carv-program';

interface ReferralResult {
  success: boolean;
  signature?: string;
  error?: string;
}

/**
 * Record a referral on-chain
 * This creates a permanent record that the referrer was credited
 */
export async function recordReferralOnChain(
  referrerWallet: string,
  refereeWallet: string
): Promise<ReferralResult> {
  try {
    if (!window.solanaWeb3) {
      throw new Error('Solana Web3.js not loaded');
    }

    const { Connection, PublicKey, Transaction, TransactionInstruction } = window.solanaWeb3;

    // Connect to CARV SVM Testnet
    const connection = new Connection(CARV_RPC_ENDPOINT, 'confirmed');
    const refereePubkey = new PublicKey(refereeWallet);

    // Create memo data
    const memoData = JSON.stringify({
      type: 'referral',
      game: 'BananaKnifeDodge',
      referrer: referrerWallet,
      referee: refereeWallet,
      timestamp: Date.now(),
      version: '1.0',
    });

    // Create memo instruction
    const encoder = new TextEncoder();
    const memoInstruction = new TransactionInstruction({
      keys: [],
      programId: new PublicKey(MEMO_PROGRAM_ID),
      data: encoder.encode(memoData),
    });

    // Build transaction
    const transaction = new Transaction().add(memoInstruction);

    // Get latest blockhash
    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('finalized');
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = refereePubkey;

    console.log('🎁 Recording referral on CARV SVM Testnet...');
    console.log('   Referrer:', referrerWallet.slice(0, 8) + '...');
    console.log('   Referee:', refereeWallet.slice(0, 8) + '...');

    // Sign and send transaction
    const signed = await window.solana.signTransaction(transaction);
    const signature = await connection.sendRawTransaction(signed.serialize(), {
      skipPreflight: false,
      preflightCommitment: 'confirmed',
    });

    console.log('✅ Referral transaction sent! Signature:', signature);

    // Wait for confirmation
    const confirmation = await connection.confirmTransaction({
      signature,
      blockhash,
      lastValidBlockHeight,
    }, 'confirmed');

    if (confirmation.value.err) {
      throw new Error('Transaction failed: ' + JSON.stringify(confirmation.value.err));
    }

    console.log('✨ Referral recorded on-chain!');
    console.log('🔍 View on explorer:', `https://explorer.carv.io/tx/${signature}`);

    return {
      success: true,
      signature,
    };

  } catch (error) {
    console.error('❌ Referral blockchain error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Fetch referral count for a wallet from on-chain records
 */
export async function fetchReferralCountOnChain(walletAddress: string): Promise<number> {
  try {
    if (!window.solanaWeb3) {
      console.warn('⚠️ Solana Web3.js not loaded, returning 0 referrals');
      return 0;
    }

    const { Connection, PublicKey } = window.solanaWeb3;
    const connection = new Connection(CARV_RPC_ENDPOINT, {
      commitment: 'confirmed',
      confirmTransactionInitialTimeout: 30000, // 30 second timeout
    });
    const memoProgramId = new PublicKey(MEMO_PROGRAM_ID);

    console.log('🔍 Fetching referral count for:', walletAddress.slice(0, 8) + '...');

    // Use Promise.race to implement timeout
    const timeoutPromise = new Promise<number>((resolve) => {
      setTimeout(() => {
        console.warn('⚠️ Referral fetch timeout, returning 0');
        resolve(0);
      }, 10000); // 10 second timeout for user experience
    });

    const fetchPromise = async (): Promise<number> => {
      // Get recent transactions to the memo program with reduced limit for speed
      const signatures = await connection.getSignaturesForAddress(
        memoProgramId,
        { limit: 50 } // Reduced limit for faster loading
      );

      let referralCount = 0;

      for (const sigInfo of signatures) {
        try {
          const tx = await connection.getTransaction(sigInfo.signature, {
            maxSupportedTransactionVersion: 0,
          });

          if (!tx || !tx.meta) continue;

          // Find memo instruction
          const memoInstruction = tx.transaction.message.instructions.find((ix: any) => {
            if (ix.programIdIndex !== undefined) {
              const programId = tx.transaction.message.staticAccountKeys?.[ix.programIdIndex] ||
                              tx.transaction.message.accountKeys?.[ix.programIdIndex];
              return programId && programId.equals(memoProgramId);
            }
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
              // Count referrals where this wallet is the referrer
              if (parsed.type === 'referral' && 
                  parsed.game === 'BananaKnifeDodge' && 
                  parsed.referrer === walletAddress) {
                referralCount++;
              }
            } catch (e) {
              // Skip non-JSON memos
            }
          }
        } catch (e) {
          // Skip failed transactions
        }
      }

      console.log('✅ Found', referralCount, 'on-chain referrals');
      return referralCount;
    };

    // Race between timeout and actual fetch
    return await Promise.race([fetchPromise(), timeoutPromise]);

  } catch (error) {
    console.error('❌ Failed to fetch referral count:', error);
    return 0;
  }
}

/**
 * Check if a referral has already been recorded on-chain
 * This prevents duplicate referral credits
 */
export async function hasReferralBeenRecorded(
  referrerWallet: string,
  refereeWallet: string
): Promise<boolean> {
  try {
    if (!window.solanaWeb3) return false;

    const { Connection, PublicKey } = window.solanaWeb3;
    const connection = new Connection(CARV_RPC_ENDPOINT, 'confirmed');
    const memoProgramId = new PublicKey(MEMO_PROGRAM_ID);

    // Check recent transactions
    const signatures = await connection.getSignaturesForAddress(
      memoProgramId,
      { limit: 100 }
    );

    for (const sigInfo of signatures) {
      try {
        const tx = await connection.getTransaction(sigInfo.signature, {
          maxSupportedTransactionVersion: 0,
        });

        if (!tx || !tx.meta) continue;

        const memoInstruction = tx.transaction.message.instructions.find((ix: any) => {
          if (ix.programIdIndex !== undefined) {
            const programId = tx.transaction.message.staticAccountKeys?.[ix.programIdIndex] ||
                            tx.transaction.message.accountKeys?.[ix.programIdIndex];
            return programId && programId.equals(memoProgramId);
          }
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
            if (parsed.type === 'referral' && 
                parsed.referrer === referrerWallet && 
                parsed.referee === refereeWallet) {
              return true; // Referral already recorded
            }
          } catch (e) {
            // Skip
          }
        }
      } catch (e) {
        // Skip
      }
    }

    return false;
  } catch (error) {
    console.error('❌ Failed to check referral:', error);
    return false;
  }
}
