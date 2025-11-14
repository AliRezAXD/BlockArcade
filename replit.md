# Banana Knife Dodge - CARV SVM Hackathon Game

## Overview

Banana Knife Dodge is a web-based endless runner game built for the CARV SVM Hackathon. Players control a banana character that must jump over flying knives while collecting CARV coins. The game features blockchain integration with the CARV SVM Testnet, allowing players to connect their Phantom wallet and mint their high scores as on-chain records.

The application is built as a full-stack web application with a React frontend powered by Three.js for potential 3D graphics support, an Express backend for API routing, and PostgreSQL database integration via Drizzle ORM for persistent data storage.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack**: The frontend uses React 18 with TypeScript, built with Vite as the bundler. The UI is styled with Tailwind CSS and uses Radix UI components for accessible, pre-built interface elements.

**Game Rendering**: The game uses HTML5 Canvas for 2D rendering of the banana character, knives, and coins. The canvas-based approach was chosen for its simplicity and performance for 2D sprite-based games, avoiding the overhead of WebGL when not needed for 3D graphics.

**3D Capabilities**: While the current game is 2D, the project includes React Three Fiber (@react-three/fiber) and related libraries (drei, postprocessing), providing the infrastructure for future 3D enhancements if needed. This decision allows for easy upgrades to 3D graphics without major architectural changes.

**State Management**: Zustand is used for state management with three separate stores:
- `useBananaGame`: Manages game-specific state (muted status, audio playback)
- `useGame`: Controls game phases (ready, playing, ended) using subscribeWithSelector middleware for reactive phase transitions
- `useAudio`: Handles background music and sound effects

This separation of concerns allows each store to manage its specific domain independently while remaining lightweight and performant.

**Client-Side Routing**: The application appears to be a single-page game with no complex routing needs. A basic not-found page exists for edge cases.

### Backend Architecture

**Server Framework**: Express.js serves as the backend framework, chosen for its simplicity and Node.js ecosystem compatibility. The server is configured with ESM modules (type: "module" in package.json).

**API Design**: The backend uses a route registration pattern (`registerRoutes`) that returns an HTTP server instance. Routes are prefixed with `/api` and include request/response logging middleware that tracks request duration and response payloads.

**Development vs Production**: The architecture separates concerns between development and production:
- Development: Uses Vite's middleware mode for HMR (Hot Module Replacement) and dev server capabilities
- Production: Serves static files from the built `dist/public` directory

**Session Management**: The project includes `connect-pg-simple` for PostgreSQL-backed session storage, indicating support for user sessions and authentication, though specific auth routes are not yet implemented.

### Data Storage Solutions

**ORM**: Drizzle ORM is used for type-safe database operations with PostgreSQL. The configuration points to Neon Database's serverless PostgreSQL offering (@neondatabase/serverless).

**Schema Design**: The database schema defines a `users` table with:
- Serial primary key (id)
- Unique username
- Password field (suggests authentication capability)

The schema uses Drizzle-Zod integration for runtime validation of insert operations.

**Storage Abstraction**: A storage interface pattern is implemented with:
- `IStorage` interface defining CRUD contracts
- `MemStorage` implementation for in-memory data (development/testing)
- Design allows easy swapping to database-backed implementation

**Migration Strategy**: Database migrations are managed through Drizzle Kit, with migrations stored in the `/migrations` directory and schema defined in `/shared/schema.ts`.

### Authentication and Authorization

**Wallet-Based Auth**: The primary authentication mechanism is Solana wallet connection (Phantom wallet) for blockchain interactions. Users connect their wallet to mint high scores and interact with the CARV SVM Testnet.

**Traditional Auth Structure**: The codebase includes infrastructure for username/password authentication (users table), though the implementation is not yet active. This suggests a hybrid approach where users might optionally create accounts for additional features.

**Session Security**: PostgreSQL-backed sessions provide server-side session management, more secure than client-side only approaches.

### External Dependencies

**Blockchain Integration**:
- **Solana Web3.js**: Loaded via CDN (`@solana/web3.js`) for wallet connection and blockchain transactions
- **CARV SVM Testnet**: Custom RPC endpoint at `https://testnet.carv.io/rpc` for testnet transactions
- **Phantom Wallet**: Primary wallet provider for user authentication and transaction signing
- **Memo Program**: Uses Solana's standard Memo program (MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr) for on-chain score logging

The blockchain integration provides two layers:
1. **Production-Ready**: Transaction memos create verifiable on-chain records of high scores with JSON metadata including player wallet, score, timestamp, and achievement tier
2. **Future Upgrade Path**: Architecture designed for custom Anchor program deployment with PDA-based high score accounts (client/src/lib/carv-program.ts defines the full program interface)

Achievement tiers unlock based on score milestones:
- Banana Novice: 50+ points
- Banana Adept: 100+ points
- Banana Master: 200+ points
- Banana Legend: 500+ points

**Database Services**:
- **Neon Database**: Serverless PostgreSQL provider chosen for its Replit compatibility and low-latency connections
- Environment variable `DATABASE_URL` required for connection

**UI Component Library**:
- **Radix UI**: Comprehensive set of unstyled, accessible React components (accordion, dialog, dropdown, etc.)
- **shadcn/ui pattern**: Components follow the shadcn/ui architecture of copy-paste components built on Radix primitives
- Provides accessibility out-of-the-box while maintaining full styling control via Tailwind

**Build and Development Tools**:
- **Vite**: Build tool and dev server with fast HMR, GLSL shader support via plugin
- **esbuild**: Production bundler for server code, chosen for speed
- **TypeScript**: Full type safety across client, server, and shared code
- **PostCSS/Autoprefixer**: CSS processing for browser compatibility

**Fonts and Assets**:
- **@fontsource/inter**: Self-hosted Inter font for consistent typography
- Asset support for 3D models (.gltf, .glb) and audio files (.mp3, .ogg, .wav)

**Data Fetching**:
- **TanStack Query**: Client-side data fetching and caching library with custom query functions for authenticated requests
- Configured with infinite stale time and disabled refetching for game state stability

## Game Features

### Daily AI Challenges

**Overview**: The game includes a Daily AI Challenges system powered by a mock CARV Agentkit integration. Each day, players receive a unique, procedurally-generated challenge with varying difficulty levels and objectives.

**Implementation Architecture**:
- **Challenge Generation**: Deterministic daily challenges generated via date-based seeding in `client/src/lib/agentkit.ts`
- **Challenge Types**: Four distinct challenge categories:
  - **Dodge Challenges**: Avoid a specific number of knives (Easy: 20, Medium: 35, Hard: 50, Expert: 75)
  - **Collection Challenges**: Collect a target number of coins (Easy: 15, Medium: 30, Hard: 50, Expert: 75)
  - **Survival Challenges**: Survive for a specific duration (Easy: 45s, Medium: 75s, Hard: 120s, Expert: 180s)
  - **Score Challenges**: Achieve a target score (Easy: 150, Medium: 300, Hard: 500, Expert: 750)

**User Experience Flow**:
1. **Daily Reset**: Challenge modal appears on app launch if no challenge has been completed that day
2. **Modal Presentation**: Yellow-themed modal (`DailyChallengeModal.tsx`) displays challenge type, difficulty, target, AI tip, and reward badge name
3. **Player Choice**: Players can accept the challenge or skip it; modal persists across sessions until completed or next day
4. **Live Progress**: After acceptance, a progress bar (`ChallengeProgressBar.tsx`) appears below the score display, showing real-time completion percentage
5. **Completion Detection**: Game loop monitors challenge progress; when target is met, `markChallengeCompleted()` is called to prevent re-showing
6. **Reward System**: Upon game over, a special challenge badge is minted and added to the achievement queue
7. **Badge Notification**: Challenge reward badge displays via the existing achievement unlock notification system

**Technical Details**:
- **Persistence**: Uses localStorage with date-based keys (`dailyChallenge_YYYY-MM-DD`) to track completion
- **State Management**: Challenge state managed locally in `BananaGame.tsx` component (no global store needed)
- **Performance**: Challenge progress calculated once per frame using existing game metrics (score, dodges, coins, survival time)
- **Integration**: Seamlessly integrates with existing achievement system for reward badge minting

**UI Components**:
- `DailyChallengeModal`: Full-screen modal with yellow accent color (#FBBF24), difficulty badges, and engaging copy
- `ChallengeProgressBar`: Compact top-center progress indicator with gradient fill and percentage display

**Future Scalability**: The mock Agentkit provides a clean interface for future integration with actual CARV AI services, requiring minimal refactoring when the real API becomes available.