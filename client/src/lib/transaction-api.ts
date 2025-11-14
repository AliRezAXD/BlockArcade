/**
 * API client for transaction endpoints
 * Handles communication with backend database
 */

export interface TransactionData {
  signature: string;
  player: string;
  score: number;
  achievement?: string | null;
  nftMetadata?: any;
  tokenId?: string;
  estimatedValue?: number;
}

export interface TransactionResponse {
  success: boolean;
  transaction?: any;
  transactions?: any[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  error?: string;
  message?: string;
}

/**
 * Save a transaction to the database
 */
export async function saveTransactionToAPI(data: TransactionData): Promise<TransactionResponse> {
  try {
    const response = await fetch('/api/transactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'Failed to save transaction');
    }

    return result;
  } catch (error) {
    console.error('❌ API error saving transaction:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Fetch all transactions from the database
 */
export async function fetchTransactionsFromAPI(
  page = 1,
  limit = 50
): Promise<TransactionResponse> {
  try {
    const response = await fetch(`/api/transactions?page=${page}&limit=${limit}`);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Failed to fetch transactions');
    }

    return result;
  } catch (error) {
    console.error('❌ API error fetching transactions:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      transactions: [],
    };
  }
}
