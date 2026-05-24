import { Language, Page } from '../App';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import {
  Shield,
  Zap,
  Globe2,
  Users,
  TrendingUp,
  Lock,
  ArrowRight,
  Wallet,
  Store,
  Send,
  Vote,
} from 'lucide-react';
import { useWallet } from '../hooks/useWallet';
import { useVaultContext } from '../contexts/VaultContext';
import { formatPKRC } from '../config/token';

interface LandingPageProps {
  language: Language;
  onNavigate: (page: Page) => void;
}

const translations = {
  en: {
    hero: {
      title: 'Stable by Nature.',
      subtitle: 'Enduring by Design.',
      description:
        'The first Solana-powered stablecoin pegged to PKR. Secure, transparent, and built for Pakistan\'s digital economy.',
      cta: 'Launch App',
      secondary: 'Learn More',
    },
    features: {
      title: 'Why Choose Blinkpay?',
      subtitle: 'Built on Solana for speed, security, and scalability',
      list: [
        {
          icon: Shield,
          title: 'Fully Backed Reserves',
          description: 'Every PKRC is backed 1:1 with PKR reserves and real-time proof.',
        },
        {
          icon: Zap,
          title: 'Lightning Fast',
          description: 'Transactions settle in milliseconds on Solana blockchain.',
        },
        {
          icon: Globe2,
          title: 'Global Remittance',
          description: 'Send money to Pakistan instantly with minimal fees.',
        },
        {
          icon: Users,
          title: 'Community Governed',
          description: 'DAO-based governance where token holders shape the future.',
        },
        {
          icon: Lock,
          title: 'Bank-Grade Security',
          description: 'Multi-signature wallets and audited smart contracts.',
        },
        {
          icon: TrendingUp,
          title: 'Merchant Ready',
          description: 'Accept payments, generate invoices, and settle instantly.',
        },
      ],
    },
    products: {
      title: 'Complete Ecosystem',
      subtitle: 'Everything you need for digital payments in Pakistan',
      list: [
        {
          icon: Wallet,
          title: 'User Wallet',
          description: 'Send, receive, and manage your PKRC tokens with ease.',
        },
        {
          icon: Store,
          title: 'Merchant Portal',
          description: 'Accept payments, track invoices, and manage settlements.',
        },
        {
          icon: Send,
          title: 'Remittance Gateway',
          description: 'Convert foreign currency to PKRC tokens instantly.',
        },
        {
          icon: Vote,
          title: 'DAO Governance',
          description: 'Vote on proposals and shape the ecosystem.',
        },
      ],
    },
    stats: {
      title: 'Platform Status',
      notConnectedTitle: 'Not Connected',
      demoTitle: 'Demo Mode',
      liveTitle: 'Live Mode',
      labels: {
        minted: 'PKRC Minted',
        vaults: 'Active Vaults',
        network: 'Network',
        status: 'Status',
      },
    },
    cta: {
      title: 'Ready to Get Started?',
      description: 'Join the future of Pakistani digital payments today.',
      button: 'Launch Dashboard',
    },
    footer: {
      tagline: 'Powering Pakistan\'s Digital Economy',
      copyright: '© 2025 Paydar. Built on Solana.',
    },
  },
  ur: {
    hero: {
      title: 'فطری طور پر مستحکم۔',
      subtitle: 'ڈیزائن سے پائیدار۔',
      description:
        'پی کے آر سے منسلک پہلا سولانا سے چلنے والا اسٹیبل کوائن۔ محفوظ، شفاف، اور پاکستان کی ڈیجیٹل معیشت کے لیے بنایا گیا۔',
      cta: 'ایپ شروع کریں',
      secondary: 'مزید جانیں',
    },
    features: {
      title: 'پیدار کیوں منتخب کریں؟',
      subtitle: 'رفتار، سیکیورٹی اور توسیع کے لیے سولانا پر بنایا گیا',
      list: [
        {
          icon: Shield,
          title: 'مکمل طور پر محفوظ ذخائر',
          description: 'ہر اسٹیبل پی کے آر تصدیق شدہ ذخائر کے ساتھ 1:1 سے محفوظ ہے۔',
        },
        {
          icon: Zap,
          title: 'بجلی کی رفتار',
          description: 'سولانا بلاکچین پر لین دین ملی سیکنڈ میں طے ہوتا ہے۔',
        },
        {
          icon: Globe2,
          title: 'عالمی ترسیلات',
          description: 'کم فیس کے ساتھ فوری طور پر پاکستان کو رقم بھیجیں۔',
        },
        {
          icon: Users,
          title: 'کمیونٹی کے زیر انتظام',
          description: 'ڈی اے او پر مبنی گورننس جہاں ٹوکن ہولڈرز مستقبل کی تشکیل کرتے ہیں۔',
        },
        {
          icon: Lock,
          title: 'بینک درجے کی سیکیورٹی',
          description: 'ملٹی سگنیچر والیٹس اور آڈٹ شدہ سمارٹ کنٹریکٹس۔',
        },
        {
          icon: TrendingUp,
          title: 'تاجر تیار',
          description: 'ادائیگیاں قبول کریں، انوائسز بنائیں، اور فوری طور پر طے کریں۔',
        },
      ],
    },
    products: {
      title: 'مکمل ماحولیاتی نظام',
      subtitle: 'پاکستان میں ڈیجیٹل ادائیگیوں کے لیے آپ کو جو کچھ چاہیے',
      list: [
        {
          icon: Wallet,
          title: 'صارف والیٹ',
          description: 'آسانی سے اپنا اسٹیبل پی کے آر بھیجیں، وصول کریں اور منظم کریں۔',
        },
        {
          icon: Store,
          title: 'تاجر پورٹل',
          description: 'ادائیگیاں قبول کریں، انوائسز کو ٹریک کریں، اور تصفیات کا نظم کریں۔',
        },
        {
          icon: Send,
          title: 'ترسیلات گیٹ وے',
          description: 'غیر ملکی کرنسی کو فوری طور پر اسٹیبل پی کے آر میں تبدیل کریں۔',
        },
        {
          icon: Vote,
          title: 'ڈی اے او گورننس',
          description: 'تجاویز پر ووٹ دیں اور ماحولیاتی نظام کی تشکیل کریں۔',
        },
      ],
    },
    stats: {
      title: 'پلیٹ فارم کی حیثیت',
      notConnectedTitle: 'منسلک نہیں',
      demoTitle: 'ڈیمو موڈ',
      liveTitle: 'لائیو موڈ',
      labels: {
        minted: 'پی کے آر سی ٹکسال',
        vaults: 'فعال والٹس',
        network: 'نیٹ ورک',
        status: 'حیثیت',
      },
    },
    cta: {
      title: 'شروع کرنے کے لیے تیار؟',
      description: 'آج ہی پاکستانی ڈیجیٹل ادائیگیوں کے مستقبل میں شامل ہوں۔',
      button: 'ڈیش بورڈ شروع کریں',
    },
    footer: {
      tagline: 'پاکستان کی ڈیجیٹل معیشت کو طاقت دینا',
      copyright: '© 2025 پیدار۔ سولانا پر بنایا گیا۔',
    },
  },
};

export function LandingPage({ language, onNavigate }: LandingPageProps) {
  const t = translations[language];
  const { connected, demoMode } = useWallet();
  const { getTotalMinted, getVaultCount } = useVaultContext();

  const getStats = () => {
    if (!connected) {
      return {
        title: t.stats.notConnectedTitle,
        list: [
          { value: '0', label: t.stats.labels.minted },
          { value: '0', label: t.stats.labels.vaults },
          { value: 'Devnet', label: t.stats.labels.network },
          { value: language === 'en' ? 'Not Connected' : 'منسلک نہیں', label: t.stats.labels.status },
        ],
      };
    }

    // Get real vault data
    const totalMinted = getTotalMinted();
    const vaultCount = getVaultCount();

    if (demoMode) {
      return {
        title: t.stats.demoTitle,
        list: [
          { value: formatPKRC(totalMinted), label: t.stats.labels.minted },
          { value: vaultCount.toString(), label: t.stats.labels.vaults },
          { value: 'Devnet', label: t.stats.labels.network },
          { value: language === 'en' ? 'Demo' : 'ڈیمو', label: t.stats.labels.status },
        ],
      };
    }

    return {
      title: t.stats.liveTitle,
      list: [
        { value: totalMinted > 0 ? formatPKRC(totalMinted) : '0', label: t.stats.labels.minted },
        { value: vaultCount.toString(), label: t.stats.labels.vaults },
        { value: 'Devnet', label: t.stats.labels.network },
        { value: language === 'en' ? 'Live' : 'لائیو', label: t.stats.labels.status },
      ],
    };
  };

  const stats = getStats();

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-blue-900 to-slate-900 opacity-95" />
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/20 border border-emerald-400/30 backdrop-blur-sm mb-6">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-100 text-sm">Powered by Solana</span>
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl text-white mb-4">
            {t.hero.title}
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">
              {t.hero.subtitle}
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-200 max-w-2xl mx-auto mb-8">
            {t.hero.description}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => onNavigate('dashboard')}
              size="lg"
              className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8"
            >
              {t.hero.cta}
              <ArrowRight className="w-5 h-5" />
            </Button>
            <Button size="lg" variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20">
              {t.hero.secondary}
            </Button>
          </div>

          {/* Stats Preview */}
          <div className="mt-16">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
              {stats.list.map((stat, index) => {
                const getColor = () => {
                  if (connected && demoMode) return '#fb923c'; // Orange
                  if (connected) return '#34d399'; // Green
                  return '#94a3b8'; // Gray
                };
                
                return (
                  <div key={index} className="text-center">
                    <div 
                      className="text-3xl mb-1 font-bold"
                      style={{ color: getColor() }}
                    >
                      {stat.value}
                    </div>
                    <div className="text-sm text-slate-300">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl text-slate-900 mb-4">{t.features.title}</h2>
            <p className="text-lg text-slate-600">{t.features.subtitle}</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {t.features.list.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="border-emerald-200/50 hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-600 to-blue-900 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-slate-900 mb-2">{feature.title}</h3>
                    <p className="text-sm text-slate-600">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl text-slate-900 mb-4">{t.products.title}</h2>
            <p className="text-lg text-slate-600">{t.products.subtitle}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {t.products.list.map((product, index) => {
              const Icon = product.icon;
              return (
                <Card key={index} className="border-emerald-200/50 hover:border-emerald-400 transition-colors">
                  <CardContent className="p-8">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-600 to-blue-900 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="text-slate-900 mb-2">{product.title}</h3>
                        <p className="text-slate-600">{product.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-blue-50">
            <CardContent className="p-12">
              <h2 className="text-3xl text-slate-900 mb-4">{t.cta.title}</h2>
              <p className="text-lg text-slate-600 mb-8">{t.cta.description}</p>
              <Button
                onClick={() => onNavigate('dashboard')}
                size="lg"
                className="gap-2 bg-gradient-to-r from-emerald-600 to-blue-900 hover:from-emerald-700 hover:to-blue-950 px-8"
              >
                {t.cta.button}
                <ArrowRight className="w-5 h-5" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 lg:px-8 border-t border-emerald-200/50 bg-white">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-slate-600 mb-2">{t.footer.tagline}</p>
          <p className="text-sm text-slate-500">{t.footer.copyright}</p>
        </div>
      </footer>
    </div>
  );
}
