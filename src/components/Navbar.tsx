import { Button } from './ui/button';
import { Language, Page } from '../App';
import { Wallet, Globe, Menu, Radio } from 'lucide-react';
import { useState } from 'react';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { useWallet } from '../hooks/useWallet';
import { Badge } from './ui/badge';
import blinkpayLogo from '../assets/image.png';

interface NavbarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onNavigate: (page: Page) => void;
}

const translations = {
  en: {
    brand: 'Blinkpay',
    tagline: 'PKRC Token',
    dashboard: 'Dashboard',
    merchant: 'Merchant',
    remittance: 'Remittance',
    vaults: 'Vaults',
    dao: 'DAO',
    connectWallet: 'Connect Wallet',
    disconnect: 'Disconnect',
  },
  ur: {
    brand: 'Blinkpay',
    tagline: 'پی کے آر سی ٹوکن',
    dashboard: 'ڈیش بورڈ',
    merchant: 'تاجر',
    remittance: 'ترسیلات',
    vaults: 'والٹس',
    dao: 'ڈی اے او',
    connectWallet: 'والیٹ منسلک کریں',
    disconnect: 'منقطع کریں',
  },
};

export function Navbar({
  language,
  onLanguageChange,
  onNavigate,
}: NavbarProps) {
  const t = translations[language];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { connected, address, demoMode, connectWallet, disconnectWallet, toggleDemoMode } = useWallet();

  const formatAddress = (addr: string) => {
    if (!addr) return '';
    return `${addr.substring(0, 4)}...${addr.substring(addr.length - 4)}`;
  };

  const NavLinks = () => (
    <>
      <button
        onClick={() => {
          onNavigate('dashboard');
          setMobileMenuOpen(false);
        }}
        className="px-4 py-2 rounded-lg hover:bg-emerald-100 transition-colors"
      >
        {t.dashboard}
      </button>
      <button
        onClick={() => {
          onNavigate('merchant');
          setMobileMenuOpen(false);
        }}
        className="px-4 py-2 rounded-lg hover:bg-emerald-100 transition-colors"
      >
        {t.merchant}
      </button>
      <button
        onClick={() => {
          onNavigate('remittance');
          setMobileMenuOpen(false);
        }}
        className="px-4 py-2 rounded-lg hover:bg-emerald-100 transition-colors"
      >
        {t.remittance}
      </button>
      <button
        onClick={() => {
          onNavigate('vaults');
          setMobileMenuOpen(false);
        }}
        className="px-4 py-2 rounded-lg hover:bg-emerald-100 transition-colors"
      >
        {t.vaults}
      </button>
      <button
        onClick={() => {
          onNavigate('dao');
          setMobileMenuOpen(false);
        }}
        className="px-4 py-2 rounded-lg hover:bg-emerald-100 transition-colors"
      >
        {t.dao}
      </button>
    </>
  );

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-emerald-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <img 
              src={blinkpayLogo} 
              alt="Blinkpay Logo" 
              className="h-16 sm:h-24 w-auto cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => onNavigate('landing')}
            />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            <NavLinks />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Demo/Live Mode Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={toggleDemoMode}
              className={`gap-2 ${demoMode ? 'bg-amber-50 border-amber-300 hover:bg-amber-100' : 'bg-emerald-50 border-emerald-300 hover:bg-emerald-100'}`}
            >
              <Radio className={`w-4 h-4 ${demoMode ? 'text-amber-600' : 'text-emerald-600'}`} />
              <span className="hidden md:inline">{demoMode ? 'Live' : 'Demo'}</span>
            </Button>

            {/* Language Switcher */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => onLanguageChange(language === 'en' ? 'ur' : 'en')}
              className="gap-2"
            >
              <Globe className="w-4 h-4" />
              {language === 'en' ? 'اردو' : 'EN'}
            </Button>

            {/* Wallet Button */}
            {connected ? (
              <div className="flex items-center gap-2">
                {demoMode && (
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300 hidden lg:flex">
                    Demo Mode
                  </Badge>
                )}
                <Button
                  onClick={disconnectWallet}
                  variant="outline"
                  size="sm"
                  className="gap-2 bg-emerald-50 border-emerald-300 hover:bg-emerald-100"
                >
                  <Wallet className="w-4 h-4" />
                  <span className="hidden sm:inline">{formatAddress(address)}</span>
                  <span className="sm:hidden">Wallet</span>
                </Button>
              </div>
            ) : (
              <Button
                onClick={connectWallet}
                size="sm"
                className="gap-2 bg-gradient-to-r from-emerald-600 to-blue-900 hover:from-emerald-700 hover:to-blue-950"
              >
                <Wallet className="w-4 h-4" />
                <span className="hidden sm:inline">{t.connectWallet}</span>
                <span className="sm:hidden">Connect</span>
              </Button>
            )}

            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64">
                <div className="flex flex-col gap-2 mt-8">
                  <NavLinks />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
