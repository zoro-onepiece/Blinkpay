import { clusterApiUrl } from '@solana/web3.js';

export const SOLANA_CONFIG = {
  // Network configuration - using devnet for MVP
  network: (import.meta.env.VITE_SOLANA_NETWORK as string) || 'devnet',
  rpcUrl: (import.meta.env.VITE_SOLANA_RPC_URL as string) || clusterApiUrl('devnet'),
  
  // Program IDs - these will be updated once contracts are deployed to devnet
  programs: {
    pkrc: (import.meta.env.VITE_PKRC_PROGRAM_ID as string) || 'PKRC11111111111111111111111111111111111111',
    dao: (import.meta.env.VITE_DAO_PROGRAM_ID as string) || 'DAO111111111111111111111111111111111111111',
    merchant: (import.meta.env.VITE_MERCHANT_PROGRAM_ID as string) || 'MrchEsc111111111111111111111111111111111',
  },
  
  // App configuration
  appEnv: (import.meta.env.VITE_APP_ENV as string) || 'devnet',
  appName: (import.meta.env.VITE_APP_NAME as string) || 'Paydar PKRC',
};

export const isDevnet = () => SOLANA_CONFIG.network === 'devnet';
export const isMainnet = () => SOLANA_CONFIG.network === 'mainnet-beta';
