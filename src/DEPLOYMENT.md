# Paydar Deployment Guide

Complete deployment guide for the Paydar StablePKR ecosystem.

## Table of Contents
1. [Smart Contract Deployment](#smart-contract-deployment)
2. [Frontend Deployment](#frontend-deployment)
3. [Configuration](#configuration)
4. [Testing](#testing)
5. [Mainnet Launch Checklist](#mainnet-launch-checklist)

---

## Smart Contract Deployment

### Prerequisites

```bash
# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source $HOME/.cargo/env

# Install Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/v1.17.0/install)"
export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"

# Install Anchor Framework
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest
```

### Deploy to Devnet (Testing)

```bash
# 1. Set cluster to devnet
solana config set --url https://api.devnet.solana.com

# 2. Create a new wallet (or use existing)
solana-keygen new --outfile ~/.config/solana/devnet.json

# 3. Set the wallet as default
solana config set --keypair ~/.config/solana/devnet.json

# 4. Request airdrop (devnet SOL)
solana airdrop 2

# 5. Navigate to contract directory
cd contracts/stablepkr

# 6. Build the contract
anchor build

# 7. Deploy to devnet
anchor deploy --provider.cluster devnet

# 8. Repeat for other contracts
cd ../dao-governance
anchor build
anchor deploy --provider.cluster devnet

cd ../merchant-escrow
anchor build
anchor deploy --provider.cluster devnet
```

### Deploy to Mainnet-Beta

**⚠️ WARNING: Ensure thorough testing before mainnet deployment!**

```bash
# 1. Set cluster to mainnet
solana config set --url https://api.mainnet-beta.solana.com

# 2. Use your production wallet (SECURE THIS!)
solana config set --keypair ~/.config/solana/mainnet-wallet.json

# 3. Ensure sufficient SOL balance (each deployment ~2-5 SOL)
solana balance

# 4. Deploy StablePKR contract
cd contracts/stablepkr
anchor build
anchor deploy --provider.cluster mainnet

# 5. Deploy DAO contract
cd ../dao-governance
anchor build
anchor deploy --provider.cluster mainnet

# 6. Deploy Merchant contract
cd ../merchant-escrow
anchor build
anchor deploy --provider.cluster mainnet

# 7. Initialize contracts with proper parameters
anchor run initialize --provider.cluster mainnet
```

### Post-Deployment: Initialize Contracts

```bash
# Initialize StablePKR with 103.5% reserve ratio
anchor run init-stablepkr -- --reserve-ratio 10350

# Initialize DAO with 7-day voting period and 100K quorum
anchor run init-dao -- --voting-period 604800 --quorum 100000000000000

# Verify deployments
solana program show <PROGRAM_ID>
```

---

## Frontend Deployment

### Environment Variables

Create `.env.production` file:

```env
# Solana Configuration
VITE_SOLANA_NETWORK=mainnet-beta
VITE_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com

# Program IDs (Update after deployment)
VITE_STABLEPKR_PROGRAM_ID=YOUR_DEPLOYED_PROGRAM_ID
VITE_DAO_PROGRAM_ID=YOUR_DEPLOYED_PROGRAM_ID
VITE_MERCHANT_PROGRAM_ID=YOUR_DEPLOYED_PROGRAM_ID

# API Keys (Optional)
VITE_PYTH_ORACLE_URL=https://hermes.pyth.network
VITE_ANALYTICS_ID=YOUR_ANALYTICS_ID
```

### Build for Production

```bash
# Install dependencies
npm install

# Build optimized production bundle
npm run build

# Preview build locally
npm run preview
```

### Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod

# Or connect GitHub repo for automatic deployments
# Visit: https://vercel.com/new
```

### Deploy to Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod --dir=dist

# Or drag & drop the 'dist' folder at: https://app.netlify.com/drop
```

### Deploy to AWS (S3 + CloudFront)

```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configure AWS credentials
aws configure

# Create S3 bucket
aws s3 mb s3://paydar-app

# Enable static website hosting
aws s3 website s3://paydar-app --index-document index.html

# Upload build
aws s3 sync dist/ s3://paydar-app --delete

# Set up CloudFront distribution for CDN
aws cloudfront create-distribution --origin-domain-name paydar-app.s3.amazonaws.com
```

---

## Configuration

### Update Contract Integration

Edit `/src/config/contracts.ts`:

```typescript
export const SOLANA_CONFIG = {
  network: import.meta.env.VITE_SOLANA_NETWORK || 'mainnet-beta',
  rpcUrl: import.meta.env.VITE_SOLANA_RPC_URL,
};

export const PROGRAM_IDS = {
  stablePKR: import.meta.env.VITE_STABLEPKR_PROGRAM_ID,
  dao: import.meta.env.VITE_DAO_PROGRAM_ID,
  merchant: import.meta.env.VITE_MERCHANT_PROGRAM_ID,
};
```

### DNS Configuration

#### For paydar.io:

1. **Add DNS Records:**
   ```
   Type: A
   Name: @
   Value: <VERCEL_IP or CLOUDFRONT_IP>
   
   Type: CNAME
   Name: www
   Value: <your-app>.vercel.app
   ```

2. **SSL Certificate:**
   - Vercel/Netlify: Automatic
   - AWS: Use AWS Certificate Manager (ACM)

#### For stablepkr.com:

Same configuration as above.

---

## Testing

### Pre-Deployment Testing

```bash
# Run unit tests
npm run test

# Run contract tests
cd contracts/stablepkr && anchor test
cd ../dao-governance && anchor test
cd ../merchant-escrow && anchor test

# Test wallet connection
npm run dev
# Manually test Phantom/Solflare connections

# Test on devnet before mainnet
VITE_SOLANA_NETWORK=devnet npm run dev
```

### Security Audit Checklist

- [ ] Smart contracts audited by reputable firm (e.g., Kudelski, Trail of Bits)
- [ ] Multi-signature wallet set up for program authority
- [ ] Rate limiting implemented on critical functions
- [ ] Oracle price feeds verified (Pyth/Chainlink)
- [ ] Frontend XSS/CSRF protections enabled
- [ ] API keys secured in environment variables
- [ ] Private keys never committed to version control
- [ ] Emergency pause functionality tested
- [ ] Upgrade authority properly configured

---

## Mainnet Launch Checklist

### Pre-Launch

- [ ] All contracts deployed to mainnet
- [ ] Contracts initialized with production parameters
- [ ] Frontend deployed to production domain
- [ ] DNS configured correctly
- [ ] SSL certificates active
- [ ] Analytics integrated (Google Analytics, Mixpanel)
- [ ] Error monitoring set up (Sentry, LogRocket)
- [ ] Multi-sig treasury configured
- [ ] Reserve backing verified (103.5%+)
- [ ] Oracle feeds connected and verified
- [ ] Legal compliance reviewed (KYC/AML if required)
- [ ] Terms of Service and Privacy Policy published

### Launch Day

- [ ] Monitor contract events in real-time
- [ ] Watch for unusual transaction patterns
- [ ] Have emergency pause procedure ready
- [ ] Team available for immediate response
- [ ] Communication channels ready (Twitter, Discord)
- [ ] Customer support prepared

### Post-Launch Monitoring

```bash
# Monitor contract events
solana logs <PROGRAM_ID>

# Check contract balance
solana balance <PROGRAM_ACCOUNT>

# Monitor transactions
# Use Solana Explorer: https://explorer.solana.com
```

### Monitoring Tools

1. **Solana Explorer**: https://explorer.solana.com
2. **Solscan**: https://solscan.io
3. **Solana Beach**: https://solanabeach.io
4. **Custom monitoring**: Set up alerts for large transfers/mints

---

## Backup & Disaster Recovery

### Program Upgrade Authority

```bash
# Set upgrade authority to multi-sig
solana program set-upgrade-authority <PROGRAM_ID> --new-upgrade-authority <MULTISIG_ADDRESS>

# To upgrade in future (requires multi-sig approval)
solana program deploy --program-id <PROGRAM_ID> --upgrade-authority <MULTISIG_KEYPAIR> <NEW_PROGRAM.so>
```

### Emergency Procedures

1. **Pause Contracts:**
   ```bash
   anchor run pause-stablepkr
   anchor run pause-dao
   ```

2. **Communication:**
   - Post to Twitter/Discord immediately
   - Update status page
   - Email users if possible

3. **Investigation:**
   - Review transaction logs
   - Check oracle data
   - Analyze contract state

---

## Support & Resources

- **Documentation**: https://docs.paydar.io
- **Discord**: https://discord.gg/paydar
- **Twitter**: https://twitter.com/paydar_io
- **Email**: support@paydar.io
- **Security**: security@paydar.io

---

## License

Copyright © 2025 Paydar. All rights reserved.
