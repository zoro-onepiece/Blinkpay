# Paydar Solana Smart Contracts

This directory contains the Anchor/Rust smart contracts for the Paydar StablePKR ecosystem.

## Contracts

### 1. StablePKR Token Contract (`stablepkr/lib.rs`)
The main stablecoin contract for minting, burning, and managing StablePKR tokens.

**Features:**
- Mint/Burn StablePKR with reserve proof verification
- Configurable reserve ratio (collateralization)
- Real-time reserve balance updates via oracles
- Transfer tokens with optional merchant receipts
- Emergency pause functionality
- Event emission for all major operations

**Key Functions:**
```rust
initialize(reserve_ratio_bps: u16)
mint_stablepkr(amount: u64, reserve_proof: [u8; 32])
burn_stablepkr(amount: u64)
update_reserves(new_reserve_balance: u64, oracle_signature: [u8; 64])
transfer_with_receipt(amount: u64, receipt_data: Option<String>)
set_paused(paused: bool)
```

### 2. DAO Governance Contract (`dao-governance/lib.rs`)
Decentralized governance system for protocol decisions.

**Features:**
- Create and vote on proposals
- Token-weighted voting system
- Configurable voting period and quorum
- Automatic proposal finalization
- Multiple proposal types (parameter changes, treasury, upgrades)
- Complete audit trail with events

**Key Functions:**
```rust
initialize_dao(voting_period: i64, quorum_threshold: u64)
create_proposal(title: String, description: String, proposal_type: ProposalType)
vote(support: bool)
finalize_proposal()
execute_proposal()
```

### 3. Merchant Escrow Contract (`merchant-escrow/lib.rs`)
Invoice and payment management system for merchants.

**Features:**
- Create merchant accounts
- Generate invoices with escrow protection
- Customer payment to escrow
- Settlement and refund mechanisms
- Transaction history and analytics
- Secure fund management

**Key Functions:**
```rust
create_merchant(business_name: String, merchant_id: String)
create_invoice(amount: u64, description: String, due_date: i64)
pay_invoice()
settle_invoice()
refund_invoice()
```

## Deployment Instructions

### Prerequisites
```bash
# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install Solana CLI
sh -c "$(curl -sSfL https://release.solana.com/v1.17.0/install)"

# Install Anchor
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest
```

### Build Contracts
```bash
# Build all contracts
anchor build

# Build specific contract
cd stablepkr && anchor build
```

### Deploy to Devnet
```bash
# Set cluster to devnet
solana config set --url devnet

# Airdrop SOL for deployment
solana airdrop 2

# Deploy StablePKR contract
anchor deploy --provider.cluster devnet --program-name stablepkr

# Deploy DAO contract
anchor deploy --provider.cluster devnet --program-name dao_governance

# Deploy Merchant contract
anchor deploy --provider.cluster devnet --program-name merchant_escrow
```

### Deploy to Mainnet-Beta
```bash
# Set cluster to mainnet
solana config set --url mainnet-beta

# Deploy (requires sufficient SOL for deployment)
anchor deploy --provider.cluster mainnet --program-name stablepkr
anchor deploy --provider.cluster mainnet --program-name dao_governance
anchor deploy --provider.cluster mainnet --program-name merchant_escrow
```

## Testing

```bash
# Run tests
anchor test

# Run specific test file
anchor test --file tests/stablepkr.ts
```

## Program IDs

Update these in your frontend after deployment:

```typescript
// Devnet
const STABLEPKR_PROGRAM_ID = "StbPKR111111111111111111111111111111111111";
const DAO_PROGRAM_ID = "DAO1111111111111111111111111111111111111111";
const MERCHANT_PROGRAM_ID = "MrchEsc1111111111111111111111111111111111111";

// Mainnet (update after deployment)
const STABLEPKR_PROGRAM_ID = "YOUR_DEPLOYED_PROGRAM_ID";
const DAO_PROGRAM_ID = "YOUR_DEPLOYED_PROGRAM_ID";
const MERCHANT_PROGRAM_ID = "YOUR_DEPLOYED_PROGRAM_ID";
```

## Integration with Frontend

### Initialize Anchor Provider
```typescript
import * as anchor from '@project-serum/anchor';
import { Program } from '@project-serum/anchor';
import { StablePKR } from './types/stablepkr';

const connection = new anchor.web3.Connection(
  'https://api.mainnet-beta.solana.com'
);

const wallet = new anchor.Wallet(/* your wallet */);
const provider = new anchor.AnchorProvider(connection, wallet, {});
const program = new Program<StablePKR>(IDL, STABLEPKR_PROGRAM_ID, provider);
```

### Mint StablePKR
```typescript
const tx = await program.methods
  .mintStablepkr(new anchor.BN(amount), reserveProof)
  .accounts({
    state: statePDA,
    mint: mintPDA,
    recipient: recipientTokenAccount,
    authority: wallet.publicKey,
    tokenProgram: TOKEN_PROGRAM_ID,
  })
  .rpc();
```

### Create DAO Proposal
```typescript
const tx = await program.methods
  .createProposal(title, description, proposalType)
  .accounts({
    dao: daoPDA,
    proposal: proposalPDA,
    proposerTokenAccount: tokenAccount,
    proposer: wallet.publicKey,
    systemProgram: SystemProgram.programId,
  })
  .rpc();
```

## Security Considerations

1. **Multi-Signature Treasury**: Implement multi-sig for authority accounts
2. **Oracle Security**: Use verified oracles (Pyth/Chainlink) for reserve updates
3. **Rate Limiting**: Implement rate limits on minting/burning
4. **Audit**: Get contracts audited before mainnet deployment
5. **Upgradability**: Use program upgrades carefully with governance
6. **Testing**: Thoroughly test on devnet before mainnet

## License

Copyright © 2025 Paydar. All rights reserved.
