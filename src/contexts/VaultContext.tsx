import { createContext, useContext, useState, ReactNode } from 'react';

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

interface VaultContextType {
  vaults: UserVault[];
  addVault: (vault: UserVault) => void;
  updateVault: (index: number, vault: UserVault) => void;
  getTotalMinted: () => number;
  getVaultCount: () => number;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

const initialVaults: UserVault[] = [
  {
    owner: 'Demo User',
    collateralMint: 'So11111111111111111111111111111111111111112',
    collateralAmount: 10,
    debtAmount: 500,
    healthRatio: 200,
    stabilityFeeRate: 200,
    lastFeeUpdate: Date.now() / 1000,
    accumulatedFees: 2.5,
  },
  {
    owner: 'Demo User',
    collateralMint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    collateralAmount: 1000,
    debtAmount: 800,
    healthRatio: 130,
    stabilityFeeRate: 100,
    lastFeeUpdate: Date.now() / 1000,
    accumulatedFees: 1.2,
  },
];

export function VaultProvider({ children }: { children: ReactNode }) {
  const [vaults, setVaults] = useState<UserVault[]>(initialVaults);

  const addVault = (vault: UserVault) => {
    setVaults([...vaults, vault]);
  };

  const updateVault = (index: number, vault: UserVault) => {
    const updatedVaults = [...vaults];
    updatedVaults[index] = vault;
    setVaults(updatedVaults);
  };

  const getTotalMinted = () => {
    return vaults.reduce((total, vault) => total + vault.debtAmount, 0);
  };

  const getVaultCount = () => {
    return vaults.length;
  };

  return (
    <VaultContext.Provider
      value={{
        vaults,
        addVault,
        updateVault,
        getTotalMinted,
        getVaultCount,
      }}
    >
      {children}
    </VaultContext.Provider>
  );
}

export function useVaultContext() {
  const context = useContext(VaultContext);
  if (context === undefined) {
    throw new Error('useVaultContext must be used within a VaultProvider');
  }
  return context;
}
