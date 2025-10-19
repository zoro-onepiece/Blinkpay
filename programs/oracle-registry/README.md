# Oracle Registry Program

## Overview
Centralized oracle price feed registry for PKRC vault system, aggregating Pyth and Switchboard price data.

## Features

- **Multi-Oracle Support**: Pyth (primary) + Switchboard (fallback)
- **Price Aggregation**: Time-weighted average prices
- **Staleness Checks**: Reject prices older than 60 seconds
- **Confidence Intervals**: Include price confidence for risk assessment
- **Admin Controls**: Governance can add/remove oracle sources

## Supported Price Feeds

### Pyth Network (Primary)
- SOL/USD: `H6ARHf6YXhGYeQfUzQNGk6rDNnLBQKrenN712K4AQJEG`
- USDC/USD: `Gnt27xtC473ZT2Mw5u8wZ68Z3gULkSTb5DuxJy7eJotD`
- ETH/USD: `JBu1AL4obBcCMqKBBxhpWCNUt136ijcuMZLFvTP7iWdB`

### Switchboard (Fallback)
- SOL/USD aggregator
- USDC/USD aggregator

## Account Structure

```rust
pub struct OracleRegistry {
    pub authority: Pubkey,
    pub oracles: Vec<OracleSource>,
}

pub struct OracleSource {
    pub symbol: String,              // e.g., "SOL/USD"
    pub oracle_type: OracleType,     // Pyth, Switchboard
    pub account: Pubkey,             // Oracle account
    pub enabled: bool,
    pub priority: u8,                // 0 = highest priority
}

pub struct PriceData {
    pub price: u64,                  // Price in USD (8 decimals)
    pub confidence: u64,             // Confidence interval
    pub timestamp: i64,              // Unix timestamp
    pub source: OracleType,
}
```

## Instructions

### 1. `initialize_registry`
- Create oracle registry
- Set governance authority

### 2. `add_oracle_source`
- Add new price feed
- Specify oracle type and account
- Set priority (Governance only)

### 3. `get_price`
- Fetch current price from oracle
- Check staleness
- Return price with confidence
- Fallback to secondary if primary fails

### 4. `update_oracle_priority`
- Change oracle priority
- Enable/disable oracle sources

## Integration

```typescript
// Frontend usage
import { OracleRegistry } from '@/lib/oracle';

const oracle = new OracleRegistry(connection);
const solPrice = await oracle.getPrice('SOL/USD');

console.log({
  price: solPrice.price / 1e8, // Convert to decimal
  confidence: solPrice.confidence / 1e8,
  timestamp: new Date(solPrice.timestamp * 1000),
});
```

## Development Status

- [ ] Anchor program implementation
- [ ] Pyth integration
- [ ] Switchboard integration
- [ ] Price staleness checks
- [ ] Confidence interval validation
- [ ] Frontend oracle client
- [ ] Testing
- [ ] Deployment
