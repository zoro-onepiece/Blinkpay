# PKRC Vault Program (Core CDP System)

## Overview
This is the core Collateralized Debt Position (CDP) system for PKRC stablecoin, replicating DAI's vault mechanism on Solana.

## Features

### 1. **Vault Management**
- Create vaults by depositing collateral
- Mint PKRC against collateral (over-collateralized)
- Repay PKRC debt and withdraw collateral
- Support multiple collateral types (SOL, USDC, etc.)

### 2. **Risk Parameters**
- **Collateralization Ratio**: Minimum 150% (configurable via governance)
- **Liquidation Ratio**: 125% threshold
- **Stability Fee**: Annual interest rate on borrowed PKRC (e.g., 2% APY)
- **Liquidation Penalty**: 13% penalty on liquidated collateral

### 3. **Safety Mechanisms**
- Real-time health ratio monitoring
- Automatic liquidation when collateral ratio drops below threshold
- Oracle-based price feeds (Pyth/Switchboard)
- Governance-controlled risk parameters

## Architecture

### Program Accounts (PDAs)

```
┌─────────────────────────────────────────┐
│           Global Config PDA              │
│  - Risk parameters (ratios, fees)       │
│  - Authorized collateral types          │
│  - Oracle registry reference            │
│  - DAO governance authority             │
└─────────────────────────────────────────┘
                    │
        ┌───────────┴───────────┬───────────────────┐
        │                       │                   │
┌───────▼──────────┐   ┌───────▼──────────┐   ┌───▼─────────────┐
│  User Vault PDA  │   │  User Vault PDA  │   │  User Vault PDA │
│  Owner: User A   │   │  Owner: User B   │   │  Owner: User C  │
│  Collateral: SOL │   │  Collateral: USDC│   │  Collateral: SOL│
│  Debt: 1000 PKRC │   │  Debt: 500 PKRC  │   │  Debt: 2000 PKRC│
│  Health: 180%    │   │  Health: 160%    │   │  Health: 140%   │
└──────────────────┘   └──────────────────┘   └─────────────────┘
```

### Account Structure

#### 1. GlobalConfig (PDA: ["global-config"])
```rust
pub struct GlobalConfig {
    pub authority: Pubkey,              // DAO governance
    pub oracle_registry: Pubkey,        // Oracle program
    pub pkrc_mint: Pubkey,              // PKRC token mint
    pub treasury: Pubkey,               // Fee collection
    pub total_collateral_value: u64,   // USD value
    pub total_debt: u64,                // PKRC minted
    pub collateral_types: Vec<CollateralType>,
}
```

#### 2. UserVault (PDA: ["vault", user_pubkey, collateral_mint])
```rust
pub struct UserVault {
    pub owner: Pubkey,
    pub collateral_mint: Pubkey,
    pub collateral_amount: u64,
    pub debt_amount: u64,               // PKRC borrowed
    pub stability_fee_rate: u64,        // Annual rate (basis points)
    pub last_fee_update: i64,           // Timestamp
    pub accumulated_fees: u64,          // Unpaid fees
}
```

#### 3. CollateralType
```rust
pub struct CollateralType {
    pub mint: Pubkey,
    pub min_collateral_ratio: u16,      // e.g., 150 = 150%
    pub liquidation_ratio: u16,         // e.g., 125 = 125%
    pub liquidation_penalty: u16,       // e.g., 13 = 13%
    pub stability_fee: u16,             // Annual APY in basis points
    pub debt_ceiling: u64,              // Max PKRC mintable
    pub enabled: bool,
}
```

## Instructions

### 1. `initialize_config`
- Initialize global configuration
- Set DAO authority
- Link oracle registry
- Define initial collateral types

### 2. `create_vault`
- Create new vault for user
- Specify collateral type
- Initialize with zero debt

### 3. `deposit_collateral`
- Deposit collateral into vault
- Update collateral amount
- Recalculate health ratio

### 4. `mint_pkrc`
- Mint PKRC against collateral
- Verify collateral ratio > minimum
- Transfer PKRC to user
- Accrue stability fees

### 5. `repay_pkrc`
- Repay PKRC debt
- Burn repaid PKRC
- Pay accumulated stability fees
- Reduce debt amount

### 6. `withdraw_collateral`
- Withdraw collateral from vault
- Verify remaining collateral ratio > minimum
- Transfer collateral to user

### 7. `liquidate_vault`
- Check vault health ratio < liquidation threshold
- Seize collateral
- Burn debt amount
- Pay liquidation penalty to liquidator
- Close unhealthy vault

### 8. `update_stability_fees`
- Calculate accrued fees based on time
- Compound fees into debt
- Update last fee timestamp

### 9. `update_collateral_params` (Governance only)
- Update risk parameters
- Modify collateral ratios
- Adjust stability fees
- Change debt ceilings

## Math & Formulas

### Health Ratio
```
Health Ratio = (Collateral Value USD / Debt Value USD) * 100

Example:
- Collateral: 10 SOL @ $100 = $1,000
- Debt: 500 PKRC @ $1 = $500
- Health Ratio = ($1,000 / $500) * 100 = 200%
```

### Minimum PKRC Mintable
```
Max PKRC = (Collateral Value / Min Collateral Ratio) * 100

Example:
- Collateral: 10 SOL @ $100 = $1,000
- Min Ratio: 150%
- Max PKRC = ($1,000 / 150) * 100 = 666 PKRC
```

### Stability Fee Calculation
```
Accumulated Fee = Principal * (1 + rate)^time - Principal

Example:
- Debt: 1000 PKRC
- Rate: 2% APY
- Time: 1 year
- Fee = 1000 * (1.02)^1 - 1000 = 20 PKRC
```

### Liquidation Calculation
```
Liquidator Receives:
- Collateral Value = Debt + Liquidation Penalty
- Penalty = Debt * 13% = Debt * 0.13

Example:
- Debt: 500 PKRC = $500
- Penalty: $500 * 0.13 = $65
- Liquidator gets collateral worth: $565
```

## Safety Checks

### Before Minting PKRC:
1. ✓ Vault has sufficient collateral
2. ✓ New health ratio ≥ minimum collateral ratio
3. ✓ Collateral type is enabled
4. ✓ Debt ceiling not exceeded

### Before Withdrawing Collateral:
1. ✓ Vault has sufficient collateral
2. ✓ Remaining health ratio ≥ minimum collateral ratio
3. ✓ Debt is zero OR ratio stays above minimum

### Before Liquidation:
1. ✓ Vault health ratio < liquidation threshold
2. ✓ Oracle price is fresh (< 60 seconds old)
3. ✓ Liquidator has sufficient PKRC to cover debt

## Integration with Existing PKRC System

### 1. Token Config Update
```typescript
// src/config/token.ts
export const VAULT_CONFIG = {
  programs: {
    vault: 'VaultProgramID...',
    collateral: 'CollateralAdapterID...',
    oracle: 'OracleRegistryID...',
  },
  collateralTypes: [
    {
      symbol: 'SOL',
      mint: 'So11111111111111111111111111111111111111112',
      minRatio: 150,
      liquidationRatio: 125,
      stabilityFee: 200, // 2% APY
    },
    {
      symbol: 'USDC',
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      minRatio: 120,
      liquidationRatio: 110,
      stabilityFee: 100, // 1% APY
    },
  ],
};
```

### 2. Dashboard Integration
- Display total PKRC supply from vaults
- Show user's vault positions
- Health ratio monitoring
- Liquidation warnings

### 3. DAO Governance
- Vote on collateral type additions
- Adjust risk parameters
- Set stability fees
- Approve oracle sources

## Development Status

- [ ] Smart contract development (Anchor/Rust)
- [ ] Oracle integration (Pyth/Switchboard)
- [ ] Frontend vault UI
- [ ] Liquidation bot service
- [ ] Governance parameter updates
- [ ] Testing & audits
- [ ] Devnet deployment
- [ ] Mainnet deployment

## Security Considerations

1. **Oracle Risk**: Price feed manipulation could cause improper liquidations
2. **Liquidation Risk**: Network congestion could prevent timely liquidations
3. **Governance Risk**: Malicious parameter changes could destabilize system
4. **Smart Contract Risk**: Bugs in vault logic could lose user funds

## Next Steps

1. Implement Anchor programs for vault management
2. Integrate Pyth oracle for SOL/USD price feeds
3. Build frontend vault creation and management UI
4. Deploy liquidation keeper bot
5. Add governance controls for risk parameters
6. Conduct security audits
7. Deploy to devnet for testing
