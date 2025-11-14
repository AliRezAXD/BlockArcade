// Referral system utilities

/**
 * Generate referral code from wallet address
 * Format: Direct wallet address for cross-browser compatibility
 * In production, this could be a shorter hash or server-side mapping
 */
export function generateReferralCode(walletAddress: string): string {
  // For simplicity and cross-browser compatibility, use the full wallet address
  // This ensures decoding works even in a different browser
  return walletAddress;
}

/**
 * Extract wallet address from referral code
 * Returns null if invalid format
 */
export function decodeReferralCode(referralCode: string): string | null {
  // The referral code IS the wallet address
  // Validate it looks like a Solana public key (base58, ~44 chars)
  if (!referralCode || referralCode.length < 32 || referralCode.length > 44) {
    return null;
  }
  
  // Basic validation: should only contain base58 characters
  const base58Regex = /^[1-9A-HJ-NP-Za-km-z]+$/;
  if (!base58Regex.test(referralCode)) {
    return null;
  }
  
  return referralCode;
}

/**
 * Increment referral count for a wallet
 */
export function incrementReferralCount(walletAddress: string): void {
  const key = `referralCount_${walletAddress}`;
  const currentCount = parseInt(localStorage.getItem(key) || '0');
  localStorage.setItem(key, (currentCount + 1).toString());
  console.log(`✅ Incremented referral count for ${walletAddress.slice(0, 8)}... to ${currentCount + 1}`);
}

/**
 * Get a short display version of referral code for UI
 */
export function getShortReferralCode(walletAddress: string): string {
  return `BAN${walletAddress.slice(-6).toUpperCase()}`;
}
