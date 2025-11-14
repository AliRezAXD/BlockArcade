# BlockArcade

A blockchain-integrated web game built with React, TypeScript, Three.js, and Solana integration.

## Features

- 🎮 3D Banana Runner Game
- 🏆 Achievement System with NFT Badges
- 📊 Leaderboard
- 💰 Solana Wallet Integration
- 🎯 Daily Challenges
- 📈 Transaction History
- 👥 Referral System

## Tech Stack

- **Frontend:** React, TypeScript, Three.js, React Three Fiber
- **Backend:** Express.js, Node.js
- **Database:** Neon PostgreSQL with Drizzle ORM
- **Blockchain:** Solana (CARV SVM Testnet)
- **UI:** Tailwind CSS, Radix UI
- **State Management:** Zustand, React Query

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Solana Wallet (Phantom, Backpack, etc.)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/BlockArcade.git
cd BlockArcade
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env` file in the root directory:
```env
DATABASE_URL=your_database_url
SOLANA_RPC_URL=your_solana_rpc_url
```

4. Run the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:5000`

## Project Structure

```
BlockArcade/
├── client/          # Frontend React application
├── server/          # Backend Express server
├── shared/          # Shared types and schemas
└── attached_assets/ # Game assets and images
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - Type check
- `npm run db:push` - Push database schema

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Contact

For questions or support, please open an issue on GitHub.

