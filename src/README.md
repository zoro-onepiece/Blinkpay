# Paydar - StablePKR Ecosystem 🇵🇰

**"Stable by Nature. Enduring by Design."**

A complete Solana-powered stablecoin ecosystem for Pakistan, featuring wallet management, merchant payments, remittance gateway, and DAO governance.

![Paydar Banner](https://images.unsplash.com/photo-1608020932658-d0e19a69580b?w=1200&h=400&fit=crop)

## 🌟 Features

### 💼 User Dashboard
- Real-time wallet balance tracking
- Send/receive StablePKR with instant settlement
- Transaction history with detailed receipts
- Balance charts and analytics
- QR code generation for easy payments

### 🏪 Merchant Portal
- Create and manage invoices
- QR code payment acceptance
- Automated settlement system
- Revenue analytics and insights
- Escrow protection for transactions

### 🌍 Global Remittance
- Instant foreign currency conversion to StablePKR
- Support for USD, EUR, GBP, AED, SAR, CAD
- Ultra-low fees (90% cheaper than traditional)
- Real-time exchange rates via Pyth/Chainlink oracles
- 24/7 global access

### 🗳️ DAO Governance
- Token-weighted voting system
- Create and vote on proposals
- Transparent on-chain governance
- Community-driven decision making
- Treasury management

### 🔐 Security Features
- Multi-signature treasury
- Proof-of-reserves verification
- Bank-grade encryption
- Audited smart contracts
- Emergency pause functionality

## 🚀 Quick Start

### Demo Mode

1. **Launch the App**: The application runs in demo mode by default
2. **Click "Demo" Button**: Toggle demo mode in the navbar
3. **Explore Features**: Navigate through all pages with pre-loaded data

### Connect Real Wallet

1. **Install Phantom Wallet**: https://phantom.app
2. **Click "Connect Wallet"**: In the navbar
3. **Approve Connection**: In Phantom popup
4. **Start Using**: All features now connected to your actual wallet

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern UI framework
- **TypeScript** - Type-safe development
- **Tailwind CSS v4** - Utility-first styling
- **Shadcn/ui** - High-quality components
- **Recharts** - Interactive charts
- **Lucide Icons** - Beautiful icons

### Blockchain
- **Solana** - High-performance blockchain
- **Anchor Framework** - Smart contract development
- **Rust** - Contract programming language
- **Web3.js** - Blockchain interaction
- **Phantom/Solflare** - Wallet adapters

### Smart Contracts
1. **StablePKR Token** - Mint/burn with reserve backing
2. **DAO Governance** - Decentralized voting system
3. **Merchant Escrow** - Secure payment processing

## 📁 Project Structure

```
paydar/
├── contracts/                 # Solana smart contracts (Rust/Anchor)
│   ├── stablepkr/            # Main stablecoin contract
│   ├── dao-governance/       # DAO voting contract
│   └── merchant-escrow/      # Merchant payment contract
├── src/
│   ├── components/           # React components
│   │   ├── Dashboard.tsx     # User wallet interface
│   │   ├── MerchantPortal.tsx # Merchant management
│   │   ├── RemittancePage.tsx # Currency conversion
│   │   ├── DAOPage.tsx       # Governance voting
│   │   ├── LandingPage.tsx   # Marketing page
│   │   ├── Navbar.tsx        # Navigation header
│   │   └── ui/               # Reusable UI components
│   ├── hooks/
│   │   └── useWallet.tsx     # Wallet connection logic
│   └── App.tsx               # Main application
├── styles/
│   └── globals.css           # Global styles & theme
├── DEPLOYMENT.md             # Deployment instructions
└── README.md                 # This file
```

## 🎨 Design System

### Color Palette
- **Primary**: Emerald Green (#059669) - Pakistan heritage
- **Secondary**: Navy Blue (#1e3a8a) - Trust & stability
- **Accent**: Silver gradients - Modern & sleek
- **Background**: Soft gradients from slate to emerald to blue

### Typography
- Clean, modern sans-serif
- Bilingual support (English + Urdu)
- Responsive sizing for all devices

## 💻 Development

### Prerequisites
```bash
node >= 18.0.0
npm >= 9.0.0
rust >= 1.70.0
solana-cli >= 1.17.0
anchor-cli >= 0.29.0
```

### Installation

```bash
# Clone the repository
git clone https://github.com/paydar/stablepkr.git
cd stablepkr

# Install frontend dependencies
npm install

# Install Rust & Solana tools
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
sh -c "$(curl -sSfL https://release.solana.com/v1.17.0/install)"

# Install Anchor
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest
```

### Run Development Server

```bash
# Start frontend (with hot reload)
npm run dev

# Visit http://localhost:5173
```

### Build Contracts

```bash
# Navigate to contract directory
cd contracts/stablepkr

# Build
anchor build

# Test
anchor test

# Deploy to devnet
anchor deploy --provider.cluster devnet
```

## 🔧 Configuration

### Environment Variables

Create `.env.local`:

```env
# Solana Network
VITE_SOLANA_NETWORK=devnet
VITE_SOLANA_RPC_URL=https://api.devnet.solana.com

# Program IDs (update after deployment)
VITE_STABLEPKR_PROGRAM_ID=YOUR_PROGRAM_ID
VITE_DAO_PROGRAM_ID=YOUR_PROGRAM_ID
VITE_MERCHANT_PROGRAM_ID=YOUR_PROGRAM_ID

# Optional APIs
VITE_PYTH_ORACLE_URL=https://hermes.pyth.network
```

## 📝 Smart Contract Functions

### StablePKR Token Contract

```rust
// Initialize with reserve ratio
initialize(reserve_ratio_bps: u16)

// Mint tokens (requires reserve proof)
mint_stablepkr(amount: u64, reserve_proof: [u8; 32])

// Burn tokens
burn_stablepkr(amount: u64)

// Update reserves (oracle)
update_reserves(new_reserve_balance: u64, oracle_signature: [u8; 64])

// Transfer with receipt
transfer_with_receipt(amount: u64, receipt_data: Option<String>)
```

### DAO Governance Contract

```rust
// Initialize DAO
initialize_dao(voting_period: i64, quorum_threshold: u64)

// Create proposal
create_proposal(title: String, description: String, proposal_type: ProposalType)

// Vote on proposal
vote(support: bool)

// Finalize and execute
finalize_proposal()
execute_proposal()
```

### Merchant Escrow Contract

```rust
// Create merchant account
create_merchant(business_name: String, merchant_id: String)

// Create invoice
create_invoice(amount: u64, description: String, due_date: i64)

// Process payment
pay_invoice()

// Settle/refund
settle_invoice()
refund_invoice()
```

## 🚀 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete deployment instructions.

### Quick Deploy to Vercel

```bash
npm install -g vercel
vercel --prod
```

### Deploy Contracts to Mainnet

```bash
# Set to mainnet
solana config set --url https://api.mainnet-beta.solana.com

# Deploy
cd contracts/stablepkr
anchor deploy --provider.cluster mainnet
```

## 🧪 Testing

### Frontend Tests
```bash
npm run test
```

### Contract Tests
```bash
cd contracts/stablepkr
anchor test
```

### Manual Testing Checklist
- [ ] Connect Phantom wallet
- [ ] Send/receive StablePKR
- [ ] Create merchant invoice
- [ ] Process remittance
- [ ] Vote on DAO proposal
- [ ] Toggle demo mode
- [ ] Test on mobile devices
- [ ] Verify bilingual content

## 🔒 Security

### Audit Status
- [ ] Smart contracts audited by [Audit Firm]
- [ ] Frontend security review completed
- [ ] Penetration testing performed

### Best Practices
- Multi-signature treasury control
- Oracle price feed verification
- Rate limiting on critical functions
- Emergency pause mechanism
- Regular security updates

### Report Security Issues
Email: security@paydar.io

## 🌐 Supported Wallets

- ✅ **Phantom** - Recommended
- ✅ **Solflare** - Supported
- 🔄 **Backpack** - Coming soon
- 🔄 **Glow** - Coming soon

## 📱 Mobile Support

Fully responsive design supporting:
- 📱 iOS (Safari, Chrome)
- 🤖 Android (Chrome, Firefox)
- 💻 Desktop (All modern browsers)

## 🌍 Internationalization

Currently supported languages:
- 🇬🇧 English
- 🇵🇰 Urdu (اردو)

## 📊 Metrics & Analytics

- Total Value Locked (TVL): Track on dashboard
- Daily Active Users (DAU): Monitor engagement
- Transaction Volume: Real-time stats
- Reserve Ratio: Always visible

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines.

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

Copyright © 2025 Paydar. All rights reserved.

This is proprietary software. Unauthorized copying, modification, or distribution is prohibited.

## 👥 Team

- **Founders**: Building the future of Pakistani finance
- **Developers**: Blockchain & full-stack experts
- **Advisors**: DeFi and traditional finance veterans

## 📞 Contact & Support

- **Website**: https://paydar.io
- **Documentation**: https://docs.paydar.io
- **Discord**: https://discord.gg/paydar
- **Twitter**: https://twitter.com/paydar_io
- **Email**: support@paydar.io
- **Telegram**: https://t.me/paydar_official

## 🗺️ Roadmap

### Q1 2025
- [x] Smart contract development
- [x] Frontend application
- [ ] Security audit
- [ ] Devnet testing

### Q2 2025
- [ ] Mainnet launch
- [ ] Mobile app (iOS/Android)
- [ ] Bank partnerships
- [ ] KYC integration

### Q3 2025
- [ ] Merchant onboarding campaign
- [ ] Remittance corridor expansion
- [ ] Enhanced DAO features
- [ ] NFT integration

### Q4 2025
- [ ] Cross-chain bridges
- [ ] Lending/borrowing
- [ ] Yield farming
- [ ] Global expansion

## ⭐ Show Your Support

If you like this project, please give it a ⭐️ on GitHub!

---

**Built with ❤️ for Pakistan's Digital Future**

*Powered by Solana | Secured by Mathematics | Governed by Community*
