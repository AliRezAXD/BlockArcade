/**
 * Transaction storage for Banana Knife Dodge
 * Uses database API as authoritative source with localStorage as cache
 */

import { saveTransactionToAPI, fetchTransactionsFromAPI } from './transaction-api';

export interface StoredTransaction {
  signature: string;
  player: string;
  score: number;
  timestamp: number;
  achievement: string | null;
  nftMetadata?: any;
  tokenId?: string;
  estimatedValue?: number;
}

const STORAGE_KEY = 'banana_transactions';
const MAX_TRANSACTIONS = 100;

/**
 * Save a new transaction to database and local storage cache
 */
export async function saveTransaction(tx: StoredTransaction): Promise<boolean> {
  try {
    console.log('💾 Saving transaction to database...', tx.signature);
    
    // Save to API first (authoritative)
    // Note: timestamp is omitted - database will use defaultNow()
    const result = await saveTransactionToAPI({
      signature: tx.signature,
      player: tx.player,
      score: tx.score,
      achievement: tx.achievement,
      nftMetadata: tx.nftMetadata,
      tokenId: tx.tokenId,
      estimatedValue: tx.estimatedValue,
    });
    
    if (!result.success) {
      console.error('❌ Failed to save to database:', result.error);
      // Still save to localStorage as fallback
      saveToLocalStorage(tx);
      return false;
    }
    
    console.log('✅ Transaction saved to database');
    
    // Save to localStorage cache on success
    saveToLocalStorage(tx);
    
    return true;
  } catch (error) {
    console.error('❌ Failed to save transaction:', error);
    // Save to localStorage as fallback
    saveToLocalStorage(tx);
    return false;
  }
}

/**
 * Internal function to save to localStorage cache
 */
function saveToLocalStorage(tx: StoredTransaction): void {
  try {
    const existing = getFromLocalStorage();
    
    // Check if transaction already exists
    if (existing.some(t => t.signature === tx.signature)) {
      console.log('📝 Transaction already in cache:', tx.signature);
      return;
    }
    
    // Add new transaction at the beginning
    const updated = [tx, ...existing];
    
    // Keep only the most recent MAX_TRANSACTIONS
    const trimmed = updated.slice(0, MAX_TRANSACTIONS);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    console.log('📦 Transaction cached locally:', tx.signature);
  } catch (error) {
    console.error('❌ Failed to cache transaction:', error);
  }
}

/**
 * Internal function to get from localStorage
 */
function getFromLocalStorage(): StoredTransaction[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    
    const transactions = JSON.parse(data);
    return Array.isArray(transactions) ? transactions : [];
  } catch (error) {
    console.error('❌ Failed to load from cache:', error);
    return [];
  }
}

/**
 * Get all transactions from database with localStorage as fallback
 */
export async function getAllTransactions(): Promise<StoredTransaction[]> {
  try {
    console.log('🔄 Fetching transactions from database...');
    
    // Fetch from API (authoritative source)
    const result = await fetchTransactionsFromAPI(1, 100);
    
    if (!result.success || !result.transactions) {
      console.warn('⚠️ Failed to fetch from database, using cache');
      return getFromLocalStorage();
    }
    
    // Convert API response to StoredTransaction format
    const transactions: StoredTransaction[] = result.transactions.map((tx: any) => ({
      signature: tx.signature,
      player: tx.player,
      score: tx.score,
      timestamp: new Date(tx.timestamp).getTime(),
      achievement: tx.achievement,
      nftMetadata: tx.nftMetadata,
      tokenId: tx.tokenId,
      estimatedValue: tx.estimatedValue,
    }));
    
    console.log('✅ Fetched', transactions.length, 'transactions from database');
    
    // Update localStorage cache
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions.slice(0, MAX_TRANSACTIONS)));
    
    return transactions;
  } catch (error) {
    console.error('❌ Failed to fetch transactions, using cache:', error);
    return getFromLocalStorage();
  }
}

/**
 * Get all transactions synchronously from cache (for backward compatibility)
 */
export function getAllTransactionsSync(): StoredTransaction[] {
  return getFromLocalStorage();
}

/**
 * Get transactions for a specific wallet
 */
export async function getWalletTransactions(walletAddress: string): Promise<StoredTransaction[]> {
  const all = await getAllTransactions();
  return all.filter(tx => tx.player === walletAddress);
}

/**
 * Get transaction statistics
 */
export async function getTransactionStats(walletAddress?: string) {
  const all = await getAllTransactions();
  const wallet = walletAddress ? all.filter(tx => tx.player === walletAddress) : [];
  
  return {
    totalTransactions: all.length,
    myTransactions: wallet.length,
    highestScore: all.length > 0 ? Math.max(...all.map(t => t.score)) : 0,
    myHighestScore: wallet.length > 0 ? Math.max(...wallet.map(t => t.score)) : 0,
    userCount: new Set(all.map(tx => tx.player)).size,
  };
}

/**
 * Clear all transactions (for testing)
 */
export function clearTransactions(): void {
  localStorage.removeItem(STORAGE_KEY);
  console.log('🗑️ All transactions cleared');
}
