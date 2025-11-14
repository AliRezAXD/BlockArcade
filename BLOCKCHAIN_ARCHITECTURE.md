# Blockchain Architecture - Banana Knife Dodge

## Overview

This document describes the blockchain integration architecture for Banana Knife Dodge, built for the CARV SVM Hackathon. The implementation uses a hybrid approach that provides immediate functionality while maintaining a clear upgrade path to custom smart contracts.

## Implementation Strategy

### Current Implementation: Transaction Memos

**Why Memos?**
- ✅ Instant deployment - no smart contract compilation required
- ✅ Verifiable on-chain records accessible via blockchain explorers
- ✅ Standard Solana program (MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr)
- ✅ Hackathon-friendly: demonstrates blockchain integration without deployment complexity

**How It Works:**
1. Player completes a game and clicks "Mint High Score on CARV SVM"
2. Frontend creates a transaction with a memo instruction containing JSON metadata:
   ```json
   {
     "game": "BananaKnifeDodge",
     "player": "<wallet_address>",
     "score": 123,
     "timestamp": 1699999999999,
     "achievement": "🍌 Banana Novice",
     "version": "1.0"
   }
   ```
3. Transaction is signed by player's Phantom wallet
4. Transaction is sent to CARV SVM Testnet (https://testnet.carv.io/rpc)
5. On-chain signature serves as proof of score submission
6. Anyone can query these memos to build a leaderboard

**Code Location:** `client/src/lib/blockchain.ts`

### Future Implementation: Custom Anchor Program

**Why Anchor?**
- Type-safe smart contract development in Rust
- Automated IDL generation for client integration
- Battle-tested framework for Solana programs
- CARV SVM is Solana-compatible

**Planned Architecture:**

```rust
// High-level program structure (not yet implemented)

#[program]
pub mod banana_knife_dodge {
    use anchor_lang::prelude::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        // Create high score account for player
    }

    pub fn update_score(ctx: Context<UpdateScore>, new_score: u32) -> Result<()> {
        // Update score if higher than current
    }

    pub fn mint_achievement(ctx: Context<MintAchievement>, achievement_type: u8) -> Result<()> {
        // Mint Metaplex NFT for achievement
    }
}

#[account]
pub struct HighScoreAccount {
    pub player: Pubkey,        // 32 bytes
    pub score: u32,            // 4 bytes
    pub timestamp: i64,        // 8 bytes
    pub total_games: u32,      // 4 bytes
    pub bump: u8,              // 1 byte
    // Total: 49 bytes + 8-byte discriminator = 57 bytes
}
```

**PDA Derivation:**
```typescript
// Seeds: [player_pubkey, "high_score"]
const [highScorePDA, bump] = await PublicKey.findProgramAddress(
  [playerPubkey.toBuffer(), Buffer.from("high_score")],
  programId
);
```

**Code Location:** `client/src/lib/carv-program.ts` (interface definitions ready)

## Achievement System

Scores unlock NFT achievements at milestones:

| Achievement | Score Required | Description |
|-------------|----------------|-------------|
| 🍌 Banana Novice | 50+ | First steps in knife dodging |
| 🏅 Banana Adept | 100+ | Skilled banana warrior |
| 🏆 Banana Master | 200+ | Elite dodge master |
| 👑 Banana Legend | 500+ | Legendary banana survivor |

In the current memo implementation, achievements are logged in transaction data. In the future Anchor program, achievements would mint Metaplex NFTs to the player's wallet.

## CARV SVM Testnet Details

**RPC Endpoint:** https://testnet.carv.io/rpc  
**Network:** CARV SVM Chain (Solana Virtual Machine on Ethereum)  
**Explorer:** https://explorer.carv.io (if available)

**Key Features:**
- Solana-compatible execution environment
- AI-powered blockchain infrastructure
- Bridge between Ethereum security and Solana scalability
- Built on SOON Stack (Decoupled SVM)

## Leaderboard Query Example

```typescript
// Fetch on-chain high scores from memo transactions
const scores = await fetchOnChainHighScores(10);

// Returns:
// [
//   {
//     player: "ABC...XYZ",
//     score: 523,
//     timestamp: 1699999999999,
//     achievement: "👑 Banana Legend",
//     signature: "5j7s..."
//   },
//   ...
// ]
```

## Deployment Checklist

### Current (Memo-based)
- [x] Wallet connection with Phantom
- [x] Transaction building with memo instruction
- [x] Achievement tier calculation
- [x] Error handling and user feedback
- [x] On-chain transaction signing
- [ ] Deploy to CARV SVM Testnet (requires testnet access)
- [ ] Verify transactions in CARV explorer

### Future (Anchor Program)
- [ ] Write Anchor smart contract
- [ ] Add rent-exempt account initialization
- [ ] Implement score update logic
- [ ] Add Metaplex NFT minting
- [ ] Deploy program to CARV SVM Testnet
- [ ] Generate program IDL
- [ ] Update frontend with program ID
- [ ] Test full integration flow

## Security Considerations

1. **Transaction Safety:** Users must sign transactions via Phantom - no private keys handled by frontend
2. **Data Validation:** Memo data is client-generated; future program will enforce validation on-chain
3. **Account Security:** PDA-based accounts prevent unauthorized updates (future implementation)
4. **Achievement Verification:** NFT minting ensures provable achievements (future implementation)

## Testing Strategy

**Manual Testing:**
1. Connect Phantom wallet to CARV SVM Testnet
2. Complete a game with various score tiers
3. Mint high score and verify transaction signature
4. Check console logs for transaction details
5. Attempt to query leaderboard data

**Integration Testing:**
```bash
# Test wallet connection
# Test transaction building
# Test error handling (no wallet, network errors)
# Test achievement tier calculation
```

## Resources

- [CARV SVM Chain Announcement](https://medium.com/@Carv)
- [Solana Web3.js Documentation](https://solana.com/docs/clients/javascript)
- [Anchor Framework](https://www.anchor-lang.com/)
- [Metaplex Token Metadata](https://docs.metaplex.com/programs/token-metadata/)
- [SOON Network (CARV infrastructure)](https://www.soon.build/)

## Contact & Support

For hackathon-related questions:
- CARV Discord: [Join community]
- Hackathon Support: [Contact organizers]
- Technical Issues: Check CARV SVM Testnet status page
