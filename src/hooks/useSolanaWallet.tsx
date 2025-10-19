import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Connection, PublicKey, LAMPORTS_PER_SOL, Transaction, SystemProgram } from '@solana/web3.js';
import { toast } from 'sonner';
import { SOLANA_CONFIG } from '../config/solana';
import { solToPKRC } from '../config/token';

export interface SolanaTransaction {
  id: string;
  type: 'sent' | 'received';
  amount: number;
  from: string;
  to: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'failed';
  signature?: string;
}

export interface SolanaWalletContextType {
  connected: boolean;
  address: string;
  balance: number;
  solBalance: number;
  transactions: SolanaTransaction[];
  demoMode: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  toggleDemoMode: () => void;
  sendSOL: (to: string, amount: number) => Promise<void>;
  refreshBalance: () => Promise<void>;
}

const SolanaWalletContext = createContext<SolanaWalletContextType | undefined>(undefined);

// Solana connection
const connection = new Connection(SOLANA_CONFIG.rpcUrl, 'confirmed');

const DEMO_TRANSACTIONS: SolanaTransaction[] = [
  {
    id: 'demo-tx-1',
    type: 'received',
    amount: 5000,
    from: 'Demo User',
    to: 'You',
    timestamp: new Date(Date.now() - 86400000).toLocaleString(),
    status: 'completed',
    signature: 'demo-sig-1',
  },
  {
    id: 'demo-tx-2',
    type: 'sent',
    amount: 2500,
    from: 'You',
    to: 'Demo Merchant',
    timestamp: new Date(Date.now() - 172800000).toLocaleString(),
    status: 'completed',
    signature: 'demo-sig-2',
  },
  {
    id: 'demo-tx-3',
    type: 'received',
    amount: 12000,
    from: 'Demo Sender',
    to: 'You',
    timestamp: new Date(Date.now() - 259200000).toLocaleString(),
    status: 'completed',
    signature: 'demo-sig-3',
  },
];

export function SolanaWalletProvider({ children }: { children: ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState(0);
  const [solBalance, setSolBalance] = useState(0);
  const [transactions, setTransactions] = useState<SolanaTransaction[]>([]);
  const [provider, setProvider] = useState<any>(null);
  const [demoMode, setDemoMode] = useState(false);

  // Check if Phantom wallet is installed
  const getProvider = () => {
    if ('phantom' in window) {
      const provider = (window as any).phantom?.solana;
      if (provider?.isPhantom) {
        return provider;
      }
    }
    // Check for generic Solana provider
    if ('solana' in window) {
      const provider = (window as any).solana;
      if (provider?.isPhantom) {
        return provider;
      }
    }
    return null;
  };

  // Refresh balance from blockchain
  const refreshBalance = useCallback(async () => {
    if (!address) return;

    try {
      const publicKey = new PublicKey(address);
      const lamports = await connection.getBalance(publicKey);
      const sol = lamports / LAMPORTS_PER_SOL;
      
      setSolBalance(sol);
      // Convert SOL to PKRC (1 SOL = 280,000 PKRC)
      // In production, this would query the actual PKRC token balance from SPL token account
      setBalance(solToPKRC(sol));
      
    } catch (error) {
      console.error('Error fetching balance:', error);
      toast.error('Failed to fetch balance');
    }
  }, [address]);

  // Connect to Phantom wallet
  const connectWallet = async () => {
    try {
      const walletProvider = getProvider();
      
      if (!walletProvider) {
        toast.error('Phantom wallet not found. Please install Phantom wallet extension.');
        window.open('https://phantom.app/', '_blank');
        return;
      }

      const resp = await walletProvider.connect();
      const publicKey = resp.publicKey.toString();
      
      setProvider(walletProvider);
      setConnected(true);
      setAddress(publicKey);
      
      // Fetch balance
      const lamports = await connection.getBalance(new PublicKey(publicKey));
      const sol = lamports / LAMPORTS_PER_SOL;
      
      setSolBalance(sol);
      // Convert SOL to PKRC tokens
      setBalance(solToPKRC(sol));
      
      toast.success(`Connected to ${SOLANA_CONFIG.network}!`);
      
      // Listen for account changes
      walletProvider.on('accountChanged', (publicKey: any) => {
        if (publicKey) {
          setAddress(publicKey.toString());
          refreshBalance();
        } else {
          disconnectWallet();
        }
      });

      // Fetch recent transactions (limited on devnet)
      await fetchTransactions(publicKey);
      
    } catch (error: any) {
      console.error('Error connecting wallet:', error);
      if (error.code === 4001) {
        toast.error('Connection rejected');
      } else {
        toast.error('Failed to connect wallet');
      }
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    if (provider) {
      provider.disconnect();
    }
    
    setConnected(false);
    setAddress('');
    setBalance(0);
    setSolBalance(0);
    setTransactions([]);
    setProvider(null);
    setDemoMode(false);
    
    toast.info('Wallet disconnected');
  };

  // Fetch transaction history with real parsed data
  const fetchTransactions = async (publicKey: string) => {
    try {
      const pubKey = new PublicKey(publicKey);
      const signatures = await connection.getSignaturesForAddress(pubKey, { limit: 10 });
      
      // Fetch and parse actual transactions
      const txPromises = signatures.map(async (sig) => {
        try {
          const tx = await connection.getParsedTransaction(sig.signature, {
            maxSupportedTransactionVersion: 0,
          });
          
          if (!tx?.meta || !tx.transaction.message) return null;
          
          // Find the connected wallet's index in account keys
          const accountKeys = tx.transaction.message.accountKeys;
          const walletIndex = accountKeys.findIndex(
            (key) => key.pubkey.toString() === publicKey
          );
          
          if (walletIndex === -1) {
            console.warn('Wallet not found in transaction accounts');
            return null;
          }
          
          // Get balance change for the connected wallet's account
          const preBalance = tx.meta.preBalances[walletIndex] || 0;
          const postBalance = tx.meta.postBalances[walletIndex] || 0;
          const difference = postBalance - preBalance;
          const fee = tx.meta.fee || 0;
          
          // Determine transaction type and amount
          // If difference is positive, it's received. If negative, it's sent.
          const isReceived = difference > 0;
          
          // For sent transactions: difference is -(amount + fee), so Math.abs(difference) - fee = amount
          // For received transactions: difference is the amount received (positive)
          const lamportAmount = isReceived ? difference : Math.max(0, Math.abs(difference) - fee);
          const solAmount = lamportAmount / LAMPORTS_PER_SOL;
          const pkrcAmount = solToPKRC(solAmount); // Convert to PKRC tokens
          
          // Get counterparty address (first non-wallet account)
          const counterpartyKey = accountKeys.find(
            (key, idx) => idx !== walletIndex && key.pubkey.toString() !== publicKey
          );
          const counterparty = counterpartyKey 
            ? counterpartyKey.pubkey.toString() 
            : 'Unknown';
          
          return {
            id: sig.signature,
            type: isReceived ? 'received' : 'sent' as 'received' | 'sent',
            amount: pkrcAmount, // Store in PKRC tokens
            from: isReceived ? counterparty.slice(0, 8) + '...' : publicKey.slice(0, 8) + '...',
            to: isReceived ? publicKey.slice(0, 8) + '...' : counterparty.slice(0, 8) + '...',
            timestamp: sig.blockTime ? new Date(sig.blockTime * 1000).toLocaleString() : 'Unknown',
            status: sig.err ? 'failed' : 'completed' as 'completed' | 'pending' | 'failed',
            signature: sig.signature,
          };
        } catch (error) {
          console.error('Error parsing transaction:', error);
          return null;
        }
      });
      
      const parsedTxs = await Promise.all(txPromises);
      const validTxs = parsedTxs.filter((tx) => tx !== null) as SolanaTransaction[];
      
      setTransactions(validTxs);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      // Set empty array on error
      setTransactions([]);
    }
  };

  // Toggle demo mode
  const toggleDemoMode = () => {
    if (demoMode) {
      // Exit demo mode - disconnect
      disconnectWallet();
      toast.info('Exited demo mode');
    } else {
      // Enter demo mode
      const demoAddress = 'Demo' + Math.random().toString(36).substring(2, 12).toUpperCase();
      setDemoMode(true);
      setConnected(true);
      setAddress(demoAddress);
      setBalance(125000); // 125,000 PKRC demo balance
      setSolBalance(0.446);
      setTransactions(DEMO_TRANSACTIONS);
      toast.success('Demo mode activated - Try the features!');
    }
  };

  // Send SOL
  const sendSOL = async (to: string, amount: number) => {
    if (!connected) {
      toast.error('Please connect your wallet first');
      return;
    }

    // Demo mode - simulate transaction
    if (demoMode) {
      const pkrcAmount = solToPKRC(amount);
      if (pkrcAmount > balance) {
        toast.error('Insufficient PKRC balance');
        return;
      }

      const newTransaction: SolanaTransaction = {
        id: 'demo-tx-' + Date.now(),
        type: 'sent',
        amount: pkrcAmount,
        from: address.slice(0, 8) + '...',
        to: to.slice(0, 8) + '...',
        timestamp: new Date().toLocaleString(),
        status: 'completed',
        signature: 'demo-sig-' + Date.now(),
      };

      setTransactions((prev) => [newTransaction, ...prev]);
      setBalance((prev) => prev - pkrcAmount);
      toast.success(`Demo: Sent ${pkrcAmount.toLocaleString()} PKRC (${amount} SOL)!`);
      return;
    }

    // Real blockchain transaction
    if (!provider) {
      toast.error('Wallet provider not available');
      return;
    }

    if (amount > solBalance) {
      toast.error('Insufficient SOL balance');
      return;
    }

    try {
      const fromPubkey = new PublicKey(address);
      const toPubkey = new PublicKey(to);
      const lamports = amount * LAMPORTS_PER_SOL;

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey,
          toPubkey,
          lamports,
        })
      );

      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = fromPubkey;

      const signed = await provider.signTransaction(transaction);
      const signature = await connection.sendRawTransaction(signed.serialize());
      
      toast.success('Transaction sent! Confirming...');

      await connection.confirmTransaction(signature, 'confirmed');
      
      const pkrcAmount = solToPKRC(amount); // Convert SOL to PKRC for display
      
      const newTransaction: SolanaTransaction = {
        id: signature,
        type: 'sent',
        amount: pkrcAmount, // Store in PKRC tokens
        from: address.slice(0, 8) + '...',
        to: to.slice(0, 8) + '...',
        timestamp: new Date().toLocaleString(),
        status: 'completed',
        signature,
      };

      setTransactions((prev) => [newTransaction, ...prev]);
      
      // Refresh balance
      await refreshBalance();
      
      toast.success(`Successfully sent ${pkrcAmount.toLocaleString()} PKRC (${amount} SOL)!`);
    } catch (error: any) {
      console.error('Error sending SOL:', error);
      toast.error('Failed to send transaction');
    }
  };

  // Auto-refresh balance every 30 seconds
  useEffect(() => {
    if (connected && address) {
      const interval = setInterval(refreshBalance, 30000);
      return () => clearInterval(interval);
    }
  }, [connected, address, refreshBalance]);

  return (
    <SolanaWalletContext.Provider
      value={{
        connected,
        address,
        balance,
        solBalance,
        transactions,
        demoMode,
        connectWallet,
        disconnectWallet,
        toggleDemoMode,
        sendSOL,
        refreshBalance,
      }}
    >
      {children}
    </SolanaWalletContext.Provider>
  );
}

export function useSolanaWallet() {
  const context = useContext(SolanaWalletContext);
  if (context === undefined) {
    throw new Error('useSolanaWallet must be used within a SolanaWalletProvider');
  }
  return context;
}
