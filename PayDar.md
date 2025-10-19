# Paydar PKRC Ecosystem

## Recent Updates (October 14, 2025)

### Production-Ready Demo with Interactive Vault System
- **New HD Logo**: Replaced with professional PayDar HD logo in navbar (left corner, properly imported for Netlify)
- **Dynamic Realistic Statistics**: Landing page stats now change based on wallet state:
  - Not Connected: Shows gray 0s with "Not Connected" status
  - Demo Mode: Shows amber 1,300 PKRC & 2 Vaults with "Demo" status
  - Live Mode: Shows green real data with "Live" status
  - Honest, transparent presentation that builds trust
- **Interactive Demo Minting**: Fully functional vault demo system:
  - ✅ Create vaults with collateral deposit and PKRC minting
  - ✅ Mint additional PKRC from existing vaults (validates health ratio)
  - ✅ Repay PKRC debt including accumulated stability fees
  - ✅ Real-time health ratio calculations and liquidation warnings
  - ✅ Proper validation for minimum collateral ratios
- **Smart Contract Framework**: Comprehensive Rust/Anchor templates created
  - PKRC Token Program with mint/burn authority structure
  - Vault Program with full CDP mechanics (collateralization, liquidation)
  - Oracle Registry with Pyth integration structure
  - Complete SECURITY_WARNINGS.md documenting required work
- **Netlify Ready**: App configured for production deployment

## Overview

Paydar is a comprehensive digital economy platform built on Solana blockchain, featuring the PKRC stablecoin (1 PKRC = 1 PKR) designed for Pakistan's digital economy. The platform provides wallet management, merchant payment processing, international remittance services, and decentralized governance through a DAO system.

The stablecoin follows a compliance-oriented design with:
- 1:1 fiat backing with PKR reserves
- Proof-of-Reserves (PoR) verification for minting
- Annual mint limit with automatic year rollover
- Admin policies and audit trail for regulatory compliance

The application is currently configured to run on **Solana Devnet** for testing and development, with real blockchain integration through Phantom wallet support.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18.3.1 with TypeScript for type safety
- Vite 6.3.5 as the build tool and development server
- Component-based architecture with modular page structure

**State Management:**
- React Context API for global state (wallet connection, user preferences)
- Custom hooks for encapsulating business logic (useSolanaWallet, useWallet)
- Local state management with useState for component-level data

**Routing & Navigation:**
- Client-side navigation using state-based page switching
- Five main pages: Landing, Dashboard, Merchant Portal, Remittance, and DAO
- Language switching support (English/Urdu) maintained in app state

**UI Components:**
- Radix UI primitives for accessible, unstyled components
- Custom component library built on top of Radix UI (buttons, cards, dialogs, etc.)
- Shadcn/ui patterns for consistent design system
- Tailwind CSS v4 for styling with custom design tokens

**Development Server Configuration:**
- Port 5000 for cloud-ready deployment
- Host 0.0.0.0 for external connections
- WSS on port 443 for secure hot module reloading
- Configured for seamless cloud deployment

### Blockchain Integration

**Solana Web3 Stack:**
- @solana/web3.js v1.98.4 for blockchain interactions
- Solana Devnet RPC endpoint for testing
- Real transaction processing with devnet SOL

**Wallet Management:**
- Phantom wallet as primary wallet adapter
- Dual-mode operation: Demo mode and Live blockchain mode
- SolanaWalletProvider context for wallet state management
- Real-time balance fetching from blockchain
- Transaction history retrieval from Solana

**PKRC Token Economy:**
- Centralized token configuration in src/config/token.ts
- 1 PKRC = 1 PKR peg maintained through conversion helpers
- Token conversion utilities: solToPKRC(), pkrcToSOL(), formatPKRC()
- Consistent PKRC branding across all UI components (English/Urdu)

**Smart Contract Architecture:**
- Three main programs (planned for deployment):
  - PKRC Token Contract: Minting, burning, reserve management (Program ID: PKRC11111111111111111111111111111111111111)
  - DAO Governance Contract: Proposals, voting, execution (Program ID: DAO1111111111111111111111111111111111111111)
  - Merchant Escrow Contract: Invoice management, payment processing (Program ID: MrchEsc1111111111111111111111111111111111111)

**Transaction Flow:**
- Direct SOL transfers using SystemProgram
- Balance conversion (SOL to PKRC display value via TOKEN_CONFIG)
- Real transaction signatures and confirmations
- Transaction history with on-chain verification
- All values displayed in PKRC denomination

### Design System

**Theme & Styling:**
- CSS custom properties for theming (light/dark mode support)
- HSL color system with semantic color tokens
- Responsive breakpoints (mobile-first approach)
- Custom radius variables for consistent border-radius

**Typography & Spacing:**
- 16px base font size
- Variable font weights (400 normal, 500 medium)
- Consistent spacing using Tailwind's spacing scale

**Component Patterns:**
- Compound component pattern for complex UI elements
- Slot-based composition using Radix UI Slot
- Variant-based styling with class-variance-authority
- Data attributes for state-based styling

### Application Features

**Multi-language Support:**
- English and Urdu translations throughout
- Language switcher in navigation
- RTL-aware layout considerations for Urdu text

**Core Features:**
1. **Dashboard:** Wallet balance, send/receive functionality, transaction history, balance charts
2. **Merchant Portal:** Invoice creation, QR payments, revenue analytics, escrow protection
3. **Remittance:** Multi-currency support (USD, EUR, GBP, AED, SAR, CAD), instant conversion, low-fee transfers
4. **DAO Governance:** Token-weighted voting, proposal creation, community decision-making

**Data Visualization:**
- Recharts library for charts and analytics
- Area charts for balance history
- Bar charts for merchant revenue analytics

## External Dependencies

### Blockchain Services

**Solana Network:**
- Devnet RPC endpoint: `https://api.devnet.solana.com`
- Phantom wallet browser extension for authentication
- Solana Web3.js for blockchain communication

**Smart Contract Programs (Pending Deployment):**
- PKRC Token Program ID: `PKRC11111111111111111111111111111111111111`
- DAO Program ID: `DAO1111111111111111111111111111111111111111`
- Merchant Program ID: `MrchEsc1111111111111111111111111111111111111`

### UI Component Libraries

**Radix UI Primitives:**
- Comprehensive set of accessible, unstyled components
- Dialog, Dropdown, Popover, Select, Tabs, and more
- Full keyboard navigation and ARIA support

**Supporting Libraries:**
- lucide-react v0.487.0: Icon system
- recharts v2.15.2: Data visualization
- sonner v2.0.3: Toast notifications
- react-hook-form v7.55.0: Form management
- embla-carousel-react v8.6.0: Carousel functionality
- cmdk v1.1.1: Command palette
- next-themes v0.4.6: Theme management

### Styling & Build Tools

**CSS Processing:**
- Tailwind CSS v4 with @tailwindcss/postcss
- PostCSS v8.5.6 for CSS transformations
- Autoprefixer v10.4.21 for browser compatibility

**Development Tools:**
- TypeScript v5.3.3 for type checking
- Vite with React SWC for fast builds
- Path aliases (@/*) for clean imports

### Future Integration Points

**Oracle Services (Planned):**
- Pyth or Chainlink for real-time PKR exchange rates
- Reserve proof verification systems

**Payment Gateways (Planned):**
- Integration with Pakistani banking systems
- International remittance corridors

**Database (Not Currently Used):**
- Application currently operates with blockchain as source of truth
- Local state and blockchain queries for all data
- Future consideration for off-chain indexing or caching layer