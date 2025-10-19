export interface CollateralType {
  symbol: string;
  name: string;
  mint: string;
  icon: string;
  decimals: number;
  minCollateralRatio: number;
  liquidationRatio: number;
  liquidationPenalty: number;
  stabilityFee: number;
  debtCeiling: number;
  enabled: boolean;
}

export interface VaultConfig {
  programs: {
    vault: string;
    collateralAdapter: string;
    oracleRegistry: string;
  };
  collateralTypes: CollateralType[];
  globalParams: {
    minHealthRatio: number;
    liquidationThreshold: number;
    priceStalenessTolerance: number;
  };
}

export const VAULT_CONFIG: VaultConfig = {
  programs: {
    vault: 'PKRCVlt111111111111111111111111111111111111',  // Update after mainnet deployment
    collateralAdapter: 'CLTR111111111111111111111111111111111111111',  // Update after deployment
    oracleRegistry: 'ORCLreg111111111111111111111111111111111111',  // Update after deployment
  },
  collateralTypes: [
    {
      symbol: 'SOL',
      name: 'Solana',
      mint: 'So11111111111111111111111111111111111111112',
      icon: '◎',
      decimals: 9,
      minCollateralRatio: 150,
      liquidationRatio: 125,
      liquidationPenalty: 13,
      stabilityFee: 200,
      debtCeiling: 10_000_000,
      enabled: true,
    },
    {
      symbol: 'USDC',
      name: 'USD Coin',
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      icon: '$',
      decimals: 6,
      minCollateralRatio: 120,
      liquidationRatio: 110,
      liquidationPenalty: 10,
      stabilityFee: 100,
      debtCeiling: 5_000_000,
      enabled: true,
    },
    {
      symbol: 'mSOL',
      name: 'Marinade Staked SOL',
      mint: 'mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So',
      icon: 'Ⓜ',
      decimals: 9,
      minCollateralRatio: 140,
      liquidationRatio: 120,
      liquidationPenalty: 12,
      stabilityFee: 150,
      debtCeiling: 3_000_000,
      enabled: true,
    },
  ],
  globalParams: {
    minHealthRatio: 150,
    liquidationThreshold: 125,
    priceStalenessTolerance: 60,
  },
};

export interface UserVault {
  owner: string;
  collateralMint: string;
  collateralAmount: number;
  debtAmount: number;
  healthRatio: number;
  stabilityFeeRate: number;
  lastFeeUpdate: number;
  accumulatedFees: number;
}

export interface VaultStats {
  totalCollateralValue: number;
  totalDebt: number;
  globalCollateralRatio: number;
  activeVaults: number;
  totalLiquidations: number;
}

export const calculateHealthRatio = (
  collateralValue: number,
  debtValue: number
): number => {
  if (debtValue === 0) return Infinity;
  return (collateralValue / debtValue) * 100;
};

export const calculateMaxMintable = (
  collateralValue: number,
  minRatio: number
): number => {
  return (collateralValue / minRatio) * 100;
};

export const calculateStabilityFee = (
  principal: number,
  annualRate: number,
  timeInSeconds: number
): number => {
  const yearsElapsed = timeInSeconds / (365 * 24 * 60 * 60);
  const rateDecimal = annualRate / 10000;
  const accumulated = principal * Math.pow(1 + rateDecimal, yearsElapsed) - principal;
  return accumulated;
};

export const isVaultHealthy = (healthRatio: number, liquidationRatio: number): boolean => {
  return healthRatio >= liquidationRatio;
};

export const getVaultStatus = (healthRatio: number, liquidationRatio: number): {
  status: 'safe' | 'warning' | 'danger' | 'liquidatable';
  color: string;
  message: string;
} => {
  if (healthRatio >= liquidationRatio + 50) {
    return {
      status: 'safe',
      color: 'text-green-500',
      message: 'Your vault is safe',
    };
  } else if (healthRatio >= liquidationRatio + 20) {
    return {
      status: 'warning',
      color: 'text-yellow-500',
      message: 'Vault health ratio is getting low',
    };
  } else if (healthRatio >= liquidationRatio) {
    return {
      status: 'danger',
      color: 'text-orange-500',
      message: 'Vault is close to liquidation',
    };
  } else {
    return {
      status: 'liquidatable',
      color: 'text-red-500',
      message: 'Vault can be liquidated',
    };
  }
};

export const getCollateralByMint = (mint: string): CollateralType | undefined => {
  return VAULT_CONFIG.collateralTypes.find((c) => c.mint === mint);
};

export const getCollateralBySymbol = (symbol: string): CollateralType | undefined => {
  return VAULT_CONFIG.collateralTypes.find((c) => c.symbol === symbol);
};

export const formatCollateralRatio = (ratio: number): string => {
  if (ratio === Infinity) return '∞';
  return `${ratio.toFixed(0)}%`;
};

export const formatStabilityFee = (feeInBasisPoints: number): string => {
  const percentage = feeInBasisPoints / 100;
  return `${percentage.toFixed(2)}% APY`;
};
