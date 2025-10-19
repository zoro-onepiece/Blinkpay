/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SOLANA_NETWORK?: string;
  readonly VITE_SOLANA_RPC_URL?: string;
  readonly VITE_STABLEPKR_PROGRAM_ID?: string;
  readonly VITE_DAO_PROGRAM_ID?: string;
  readonly VITE_MERCHANT_PROGRAM_ID?: string;
  readonly VITE_APP_ENV?: string;
  readonly VITE_APP_NAME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  solana?: any;
  phantom?: {
    solana?: any;
  };
}
