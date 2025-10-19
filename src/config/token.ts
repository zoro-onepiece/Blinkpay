export const TOKEN_CONFIG = {
  name: 'PKRC',
  fullName: 'Paydar Coin',
  symbol: 'PKRC',
  decimals: 9,
  
  // 1 PKRC = 1 PKR (Pakistani Rupee)
  pkrRate: 1,
  
  // Token supply and economics
  maxSupply: 1_000_000_000, // 1 Billion PKRC
  initialSupply: 125_000_000, // 125 Million PKRC
  
  // Token features
  features: {
    stablecoin: true,
    pegged_to: 'PKR',
    governance: true,
    merchant_payments: true,
    remittance: true,
  },
  
  // Smart contract addresses (Solana devnet)
  contracts: {
    token: 'PKRC11111111111111111111111111111111111111',
    dao: 'DAO111111111111111111111111111111111111111',
    merchant: 'MrchEsc111111111111111111111111111111111',
  },
  
  // Display settings
  display: {
    showSymbol: true,
    precision: 2,
    format: (amount: number) => `${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} PKRC`,
  },
};

// Helper functions
export const formatPKRC = (amount: number): string => {
  return TOKEN_CONFIG.display.format(amount);
};

export const pkrcToPKR = (pkrc: number): number => {
  return pkrc * TOKEN_CONFIG.pkrRate;
};

export const pkrToPKRC = (pkr: number): number => {
  return pkr / TOKEN_CONFIG.pkrRate;
};

export const solToPKRC = (sol: number): number => {
  // For MVP: 1 SOL = 280,000 PKR = 280,000 PKRC
  const PKR_PER_SOL = 280000;
  return sol * PKR_PER_SOL;
};

export const pkrcToSOL = (pkrc: number): number => {
  // For MVP: 1 SOL = 280,000 PKRC
  const PKR_PER_SOL = 280000;
  return pkrc / PKR_PER_SOL;
};
