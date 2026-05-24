import { useState } from 'react';
import { Language } from '../App';
import { useWallet } from '../hooks/useWallet';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ArrowRight, Globe, Zap, Shield, Clock, TrendingDown, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';

interface RemittancePageProps {
  language: Language;
}

const translations = {
  en: {
    title: 'Global Remittance',
    subtitle: 'Send money to Pakistan instantly with minimal fees',
    fromCurrency: 'From Currency',
    toCurrency: 'To Currency',
    amount: 'Amount',
    youSend: 'You Send',
    theyReceive: 'They Receive',
    exchangeRate: 'Exchange Rate',
    transferFee: 'Transfer Fee',
    arrivalTime: 'Arrival Time',
    totalCost: 'Total Cost',
    sendNow: 'Send Now',
    recipientDetails: 'Recipient Details',
    recipientName: 'Recipient Name',
    recipientWallet: 'Recipient Wallet Address',
    benefits: {
      title: 'Why Choose Blinkpay Remittance?',
      list: [
        {
          icon: Zap,
          title: 'Instant Transfer',
          description: 'Funds arrive in seconds, not days',
        },
        {
          icon: TrendingDown,
          title: 'Low Fees',
          description: 'Save up to 90% on transfer fees',
        },
        {
          icon: Shield,
          title: 'Secure & Transparent',
          description: 'Track every transaction on blockchain',
        },
        {
          icon: Globe,
          title: 'Global Access',
          description: 'Send from anywhere, 24/7',
        },
      ],
    },
    recentTransfers: 'Recent Remittances',
    noTransfers: 'No remittances yet',
    instant: 'Instant',
    completed: 'Completed',
    processing: 'Processing',
  },
  ur: {
    title: 'عالمی ترسیلات',
    subtitle: 'کم فیس کے ساتھ فوری طور پر پاکستان کو رقم بھیجیں',
    fromCurrency: 'کرنسی سے',
    toCurrency: 'کرنسی تک',
    amount: 'رقم',
    youSend: 'آپ بھیجتے ہیں',
    theyReceive: 'وہ وصول کرتے ہیں',
    exchangeRate: 'تبادلے کی شرح',
    transferFee: 'منتقلی فیس',
    arrivalTime: 'پہنچنے کا وقت',
    totalCost: 'کل لاگت',
    sendNow: 'اب بھیجیں',
    recipientDetails: 'وصول کنندہ کی تفصیلات',
    recipientName: 'وصول کنندہ کا نام',
    recipientWallet: 'وصول کنندہ کا والیٹ ایڈریس',
    benefits: {
      title: 'پیدار ریمیٹنس کیوں منتخب کریں؟',
      list: [
        {
          icon: Zap,
          title: 'فوری منتقلی',
          description: 'فنڈز دنوں میں نہیں، سیکنڈوں میں پہنچتے ہیں',
        },
        {
          icon: TrendingDown,
          title: 'کم فیس',
          description: 'منتقلی فیس پر 90٪ تک بچت کریں',
        },
        {
          icon: Shield,
          title: 'محفوظ اور شفاف',
          description: 'بلاکچین پر ہر لین دین کو ٹریک کریں',
        },
        {
          icon: Globe,
          title: 'عالمی رسائی',
          description: 'کہیں سے بھی، 24/7 بھیجیں',
        },
      ],
    },
    recentTransfers: 'حالیہ ترسیلات',
    noTransfers: 'ابھی تک کوئی ترسیلات نہیں',
    instant: 'فوری',
    completed: 'مکمل',
    processing: 'پروسیسنگ',
  },
};

const currencies = [
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸', rate: 280 },
  { code: 'EUR', name: 'Euro', flag: '🇪🇺', rate: 305 },
  { code: 'GBP', name: 'British Pound', flag: '🇬🇧', rate: 355 },
  { code: 'AED', name: 'UAE Dirham', flag: '🇦🇪', rate: 76 },
  { code: 'SAR', name: 'Saudi Riyal', flag: '🇸🇦', rate: 75 },
  { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦', rate: 205 },
];

const mockRemittances = [
  {
    id: 'REM-001',
    from: 'USD',
    to: 'PKR',
    amount: 500,
    received: 140000,
    recipient: 'Ahmad Hassan',
    date: '2025-10-10 09:15',
    status: 'completed',
  },
  {
    id: 'REM-002',
    from: 'EUR',
    to: 'PKR',
    amount: 300,
    received: 91500,
    recipient: 'Sara Ali',
    date: '2025-10-09 14:32',
    status: 'completed',
  },
  {
    id: 'REM-003',
    from: 'GBP',
    to: 'PKR',
    amount: 200,
    received: 71000,
    recipient: 'Usman Malik',
    date: '2025-10-08 11:22',
    status: 'completed',
  },
];

export function RemittancePage({ language }: RemittancePageProps) {
  const t = translations[language];
  const { connected } = useWallet();
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [sendAmount, setSendAmount] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientWallet, setRecipientWallet] = useState('');

  const selectedCurrency = currencies.find((c) => c.code === fromCurrency);
  const exchangeRate = selectedCurrency?.rate || 280;
  const transferFee = 2.5; // USD
  const receiveAmount = sendAmount ? parseFloat(sendAmount) * exchangeRate : 0;
  const totalCost = sendAmount ? parseFloat(sendAmount) + transferFee : 0;

  const handleSend = () => {
    if (!sendAmount || !recipientName || !recipientWallet) {
      toast.error('Please fill in all fields');
      return;
    }
    if (!connected) {
      toast.error('Please connect your wallet first');
      return;
    }
    toast.success('Remittance initiated successfully!');
    setSendAmount('');
    setRecipientName('');
    setRecipientWallet('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-slate-900 mb-2">{t.title}</h1>
        <p className="text-slate-600">{t.subtitle}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 mb-12">
        {/* Main Transfer Card */}
        <div className="lg:col-span-2">
          <Card className="border-emerald-200">
            <CardHeader className="bg-gradient-to-br from-emerald-50 to-blue-50">
              <CardTitle>Send Money to Pakistan</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* From Currency */}
              <div>
                <Label>{t.fromCurrency}</Label>
                <Select value={fromCurrency} onValueChange={setFromCurrency}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((currency) => (
                      <SelectItem key={currency.code} value={currency.code}>
                        <div className="flex items-center gap-2">
                          <span>{currency.flag}</span>
                          <span>{currency.code}</span>
                          <span className="text-slate-500">- {currency.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Amount */}
              <div>
                <Label>{t.youSend}</Label>
                <div className="relative">
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={sendAmount}
                    onChange={(e) => setSendAmount(e.target.value)}
                    className="pr-16"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
                    {fromCurrency}
                  </div>
                </div>
              </div>

              {/* Exchange Rate Display */}
              {sendAmount && (
                <div className="bg-slate-50 p-4 rounded-lg space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">{t.exchangeRate}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-900">
                        1 {fromCurrency} = {exchangeRate} PKR
                      </span>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <RefreshCw className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">{t.transferFee}</span>
                    <span className="text-slate-900">
                      {transferFee} {fromCurrency}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">{t.arrivalTime}</span>
                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                      <Clock className="w-3 h-3 mr-1" />
                      {t.instant}
                    </Badge>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="text-slate-900">{t.totalCost}</span>
                    <span className="text-slate-900">
                      {totalCost.toFixed(2)} {fromCurrency}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-900">{t.theyReceive}</span>
                    <span className="text-2xl text-emerald-600">₨ {receiveAmount.toLocaleString()}</span>
                  </div>
                </div>
              )}

              {/* Recipient Details */}
              <div className="space-y-4 pt-4 border-t">
                <h4 className="text-slate-900">{t.recipientDetails}</h4>
                <div>
                  <Label>{t.recipientName}</Label>
                  <Input
                    placeholder="Enter recipient name..."
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                  />
                </div>
                <div>
                  <Label>{t.recipientWallet}</Label>
                  <Input
                    placeholder="Enter Solana wallet address..."
                    value={recipientWallet}
                    onChange={(e) => setRecipientWallet(e.target.value)}
                  />
                </div>
              </div>

              <Button
                onClick={handleSend}
                className="w-full bg-gradient-to-r from-emerald-600 to-blue-900 hover:from-emerald-700 hover:to-blue-950"
                size="lg"
              >
                {t.sendNow}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Benefits Sidebar */}
        <div className="space-y-6">
          <Card className="border-emerald-200">
            <CardHeader>
              <CardTitle className="text-lg">{t.benefits.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {t.benefits.list.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <div key={index} className="flex gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-600 to-blue-900 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-900 mb-1">{benefit.title}</p>
                      <p className="text-xs text-slate-600">{benefit.description}</p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="bg-gradient-to-br from-emerald-50 to-blue-50 border-emerald-200">
            <CardContent className="p-6 space-y-3">
              <div>
                <p className="text-sm text-slate-600 mb-1">Average Transfer Time</p>
                <p className="text-2xl text-slate-900">~3 sec</p>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-slate-600 mb-1">Monthly Volume</p>
                <p className="text-2xl text-slate-900">$2.4M</p>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-slate-600 mb-1">Active Users</p>
                <p className="text-2xl text-slate-900">8,500+</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Remittances */}
      <Card>
        <CardHeader>
          <CardTitle>{t.recentTransfers}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockRemittances.map((remittance) => (
              <div key={remittance.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-600 to-blue-900 flex items-center justify-center">
                    <ArrowRight className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-slate-900 mb-1">
                      {remittance.amount} {remittance.from} → ₨ {remittance.received.toLocaleString()}
                    </p>
                    <p className="text-sm text-slate-600">
                      To: {remittance.recipient} · {remittance.date}
                    </p>
                  </div>
                </div>
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                  {t.completed}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
