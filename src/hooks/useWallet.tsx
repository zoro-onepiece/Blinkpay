import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';
import { useSolanaWallet } from './useSolanaWallet';

export interface Transaction {
  id: string;
  type: 'sent' | 'received';
  amount: number;
  from: string;
  to: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'failed';
}

export interface WalletContextType {
  connected: boolean;
  address: string;
  balance: number;
  transactions: Transaction[];
  demoMode: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  toggleDemoMode: () => void;
  sendTokens: (to: string, amount: number) => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const DEMO_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-demo-001',
    type: 'received',
    amount: 5000,
    from: 'DYw8jCx9K2mNpLqR3tVbHkS7uJ4WfGe8NzM6PaQs1X2Y',
    to: 'Current',
    timestamp: '2025-10-10 14:32',
    status: 'completed',
  },
  {
    id: 'tx-demo-002',
    type: 'sent',
    amount: 2500,
    from: 'Current',
    to: 'FnM2kLp8Q1rTyXvW9NaHbK5sJ3RdGf7MzL4PcQu6Y8Z',
    timestamp: '2025-10-09 11:15',
    status: 'completed',
  },
  {
    id: 'tx-demo-003',
    type: 'received',
    amount: 12000,
    from: 'Hk9Lp2m4N7qRyTvX1WbHdK6sJ4SfGh8NzM5PaQr2X9Y',
    to: 'Current',
    timestamp: '2025-10-08 16:45',
    status: 'completed',
  },
  {
    id: 'tx-demo-004',
    type: 'sent',
    amount: 3200,
    from: 'Current',
    to: 'Jq5Rt8w1X9yUvZ2YcHfL7tK6RdGj9PzN4QbSm3Y0Z',
    timestamp: '2025-10-07 09:22',
    status: 'completed',
  },
  {
    id: 'tx-demo-005',
    type: 'received',
    amount: 8750,
    from: 'Km3Sx9z2A5bVwY8ZdHgM1uL7SfHk0QaN6PcTn4Y1Z',
    to: 'Current',
    timestamp: '2025-10-06 13:45',
    status: 'completed',
  },
];

export function WalletProvider({ children }: { children: ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [demoMode, setDemoMode] = useState(false);

  // Connect to Solana wallet
  const connectWallet = async () => {
    try {
      // Check if Phantom wallet is installed
      if (typeof window !== 'undefined' && 'solana' in window) {
        const provider = (window as any).solana;
        
        if (provider?.isPhantom) {
          const resp = await provider.connect();
          const publicKey = resp.publicKey.toString();
          
          setConnected(true);
          setAddress(publicKey);
          setBalance(125000.50); // Demo balance
          setTransactions(DEMO_TRANSACTIONS);
          
          toast.success('Wallet connected successfully!');
          
          // Listen for account changes
          provider.on('accountChanged', (publicKey: any) => {
            if (publicKey) {
              setAddress(publicKey.toString());
            } else {
              disconnectWallet();
            }
          });
        } else {
          throw new Error('Phantom wallet not found');
        }
      } else {
        // Fallback to demo mode if wallet not installed
        toast.info('Wallet extension not found. Using demo mode.');
        activateDemoMode();
      }
    } catch (error: any) {
      console.error('Error connecting wallet:', error);
      toast.error('Failed to connect wallet. Using demo mode.');
      activateDemoMode();
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    if (typeof window !== 'undefined' && 'solana' in window) {
      const provider = (window as any).solana;
      if (provider?.isPhantom) {
        provider.disconnect();
      }
    }
    
    setConnected(false);
    setAddress('');
    setBalance(0);
    setTransactions([]);
    setDemoMode(false);
    
    toast.info('Wallet disconnected');
  };

  // Activate demo mode
  const activateDemoMode = () => {
    const mockAddress = 'Demo' + Math.random().toString(36).substring(2, 15).toUpperCase();
    setConnected(true);
    setAddress(mockAddress);
    setBalance(125000.50);
    setTransactions(DEMO_TRANSACTIONS);
    setDemoMode(true);
  };

  // Toggle demo mode
  const toggleDemoMode = () => {
    if (demoMode) {
      disconnectWallet();
    } else {
      activateDemoMode();
      toast.success('Demo mode activated');
    }
  };

  // Send tokens
  const sendTokens = async (to: string, amount: number) => {
    if (!connected) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (amount > balance) {
      toast.error('Insufficient balance');
      return;
    }

    try {
      // In demo mode or with real wallet, simulate transaction
      const newTransaction: Transaction = {
        id: `tx-${Date.now()}`,
        type: 'sent',
        amount,
        from: address,
        to,
        timestamp: new Date().toLocaleString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
        status: 'completed',
      };

      setTransactions((prev) => [newTransaction, ...prev]);
      setBalance((prev) => prev - amount);
      
      toast.success(`Successfully sent ${amount} PKRC!`);
    } catch (error: any) {
      console.error('Error sending tokens:', error);
      toast.error('Failed to send tokens');
    }
  };

  return (
    <WalletContext.Provider
      value={{
        connected,
        address,
        balance,
        transactions,
        demoMode,
        connectWallet,
        disconnectWallet,
        toggleDemoMode,
        sendTokens,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

// Compatibility wrapper - delegates to SolanaWallet
export function useWallet() {
  try {
    // Use the Solana wallet context
    const solanaWallet = useSolanaWallet();
    
    // Map Solana wallet to the expected interface
    return {
      connected: solanaWallet.connected,
      address: solanaWallet.address,
      balance: solanaWallet.balance,
      transactions: solanaWallet.transactions,
      demoMode: solanaWallet.demoMode,
      connectWallet: solanaWallet.connectWallet,
      disconnectWallet: solanaWallet.disconnectWallet,
      toggleDemoMode: solanaWallet.toggleDemoMode,
      sendTokens: async (to: string, amount: number) => {
        // Convert PKRC amount back to SOL for sending using token config
        const { pkrcToSOL } = await import('../config/token');
        const solAmount = pkrcToSOL(amount);
        await solanaWallet.sendSOL(to, solAmount);
      },
    };
  } catch (error) {
    throw new Error('useWallet must be used within a SolanaWalletProvider');
  }
}
