# Banana Soul NFT Assets

## Image Assets

This directory contains the NFT image assets for Banana Soul achievement NFTs.

### Required Images:

1. **banana-soul-novice.png** - Common tier (50+ points)
   - Theme: Yellow banana with beginner badge
   - Suggested: Simple banana character with green headband

2. **banana-soul-adept.png** - Uncommon tier (100+ points)
   - Theme: Confident banana with blue aura
   - Suggested: Banana with sunglasses and blue glow effect

3. **banana-soul-master.png** - Rare tier (200+ points)
   - Theme: Skilled banana with purple energy
   - Suggested: Banana with crown and purple lightning

4. **banana-soul-legend.png** - Legendary tier (500+ points)
   - Theme: Divine banana with golden radiance
   - Suggested: Banana with angelic wings and golden halo

5. **banana-soul-collection.png** - Collection cover image
   - Theme: All four tiers displayed together
   - Suggested: Grid of all achievement tiers

### Image Specifications:

- Format: PNG with transparency
- Size: 512x512px minimum (1000x1000px recommended for Metaplex)
- Color depth: 24-bit RGB + 8-bit alpha
- Compression: Optimized for web

### Hosting for Production:

For Metaplex minting, images should be hosted on:
- **Arweave** (permanent decentralized storage) - Recommended
- **IPFS** (InterPlanetary File System)
- **Shadow Drive** (Solana-native storage)

Example Arweave URI: `ar://abc123...xyz789/banana-soul-novice.png`

### Current Status:

⚠️ **Placeholder Images** - For hackathon demo
These paths are defined in `client/src/lib/nft-metadata.ts` but actual PNG files need to be created or generated.

For the hackathon submission, you can either:
1. Generate images using image generation tools
2. Use placeholder SVG/PNG files
3. Update URIs to point to hosted demo images

The metadata structure is production-ready and will work with actual images once they're added.
