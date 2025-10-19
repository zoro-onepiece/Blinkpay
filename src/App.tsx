import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { MerchantPortal } from './components/MerchantPortal';
import { RemittancePage } from './components/RemittancePage';
import { DAOPage } from './components/DAOPage';
import VaultPage from './components/VaultPage';
import { Toaster } from './components/ui/sonner';
import { SolanaWalletProvider } from './hooks/useSolanaWallet';
import { VaultProvider } from './contexts/VaultContext';

export type Language = 'en' | 'ur';
export type Page = 'landing' | 'dashboard' | 'merchant' | 'remittance' | 'dao' | 'vaults';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [language, setLanguage] = useState<Language>('en');

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage language={language} onNavigate={setCurrentPage} />;
      case 'dashboard':
        return <Dashboard language={language} />;
      case 'merchant':
        return <MerchantPortal language={language} />;
      case 'remittance':
        return <RemittancePage language={language} />;
      case 'dao':
        return <DAOPage language={language} />;
      case 'vaults':
        return <VaultPage language={language} />;
      default:
        return <LandingPage language={language} onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-blue-50">
      <Navbar
        language={language}
        onLanguageChange={setLanguage}
        onNavigate={setCurrentPage}
      />
      {renderPage()}
      <Toaster />
    </div>
  );
}

function App() {
  return (
    <SolanaWalletProvider>
      <VaultProvider>
        <AppContent />
      </VaultProvider>
    </SolanaWalletProvider>
  );
}

export default App;
