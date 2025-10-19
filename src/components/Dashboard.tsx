import { useState } from 'react';
import { Language } from '../App';
import { useWallet } from '../hooks/useWallet';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Copy,
  ExternalLink,
  TrendingUp,
  History,
  QrCode,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  language: Language;
}

const translations = {
  en: {
    title: 'My Wallet',
    balance: 'Balance',
    send: 'Send',
    receive: 'Receive',
    history: 'Transaction History',
    recipient: 'Recipient Address',
    amount: 'Amount',
    sendButton: 'Send PKRC',
    receiveTitle: 'Receive PKRC',
    yourAddress: 'Your Address',
    copyAddress: 'Copy Address',
    scanQR: 'Scan QR Code',
    recentTransactions: 'Recent Transactions',
    viewAll: 'View All',
    price: 'PKRC Price',
    volume24h: '24h Volume',
    reserve: 'Reserve Ratio',
    chart: 'Balance History',
    noTransactions: 'No transactions yet',
    status: {
      completed: 'Completed',
      pending: 'Pending',
      failed: 'Failed',
    },
  },
  ur: {
    title: 'میرا والیٹ',
    balance: 'بیلنس',
    send: 'بھیجیں',
    receive: 'وصول کریں',
    history: 'لین دین کی تاریخ',
    recipient: 'وصول کنندہ کا پتہ',
    amount: 'رقم',
    sendButton: 'پی کے آر سی بھیجیں',
    receiveTitle: 'پی کے آر سی وصول کریں',
    yourAddress: 'آپ کا پتہ',
    copyAddress: 'پتہ کاپی کریں',
    scanQR: 'QR کوڈ اسکین کریں',
    recentTransactions: 'حالیہ لین دین',
    viewAll: 'سب دیکھیں',
    price: 'پی کے آر سی قیمت',
    volume24h: '24 گھنٹے کی حجم',
    reserve: 'ریزرو تناسب',
    chart: 'بیلنس کی تاریخ',
    noTransactions: 'ابھی تک کوئی لین دین نہیں',
    status: {
      completed: 'مکمل',
      pending: 'زیر التواء',
      failed: 'ناکام',
    },
  },
};

const mockTransactions = [
  {
    id: '1',
    type: 'received',
    amount: 5000,
    from: 'DYw8jC...x9K2',
    to: 'Current',
    timestamp: '2025-10-10 14:32',
    status: 'completed',
  },
  {
    id: '2',
    type: 'sent',
    amount: 2500,
    from: 'Current',
    to: 'FnM2kL...p8Q1',
    timestamp: '2025-10-09 11:15',
    status: 'completed',
  },
  {
    id: '3',
    type: 'received',
    amount: 12000,
    from: 'Hk9Lp2...m4N7',
    to: 'Current',
    timestamp: '2025-10-08 16:45',
    status: 'completed',
  },
  {
    id: '4',
    type: 'sent',
    amount: 3200,
    from: 'Current',
    to: 'Jq5Rt8...w1X9',
    timestamp: '2025-10-07 09:22',
    status: 'completed',
  },
];

const chartData = [
  { date: 'Oct 4', balance: 98000 },
  { date: 'Oct 5', balance: 105000 },
  { date: 'Oct 6', balance: 112000 },
  { date: 'Oct 7', balance: 108800 },
  { date: 'Oct 8', balance: 120800 },
  { date: 'Oct 9', balance: 118300 },
  { date: 'Oct 10', balance: 125000 },
];

export function Dashboard({ language }: DashboardProps) {
  const t = translations[language];
  const { connected, address, balance, transactions, sendTokens } = useWallet();
  const [sendAmount, setSendAmount] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');

  if (!connected) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <Copy className="w-8 h-8 text-emerald-600" />
            </div>
            <h3 className="text-slate-900 mb-2">Connect Your Wallet</h3>
            <p className="text-slate-600">Please connect your wallet to access the dashboard.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSend = async () => {
    if (!recipientAddress || !sendAmount) {
      toast.error('Please fill in all fields');
      return;
    }
    await sendTokens(recipientAddress, parseFloat(sendAmount));
    setSendAmount('');
    setRecipientAddress('');
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    toast.success('Address copied to clipboard!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-slate-900 mb-2">{t.title}</h1>
        <p className="text-slate-600">Manage your PKRC tokens</p>
      </div>

      {/* Balance Card */}
      <Card className="mb-8 bg-gradient-to-br from-emerald-600 to-blue-900 border-none">
        <CardContent className="p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-emerald-100 mb-2">{t.balance}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl text-white">
                  {balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-xl text-emerald-200">PKRC</span>
              </div>
              <p className="text-emerald-200 text-sm mt-2">
                ≈ ${(balance / 280).toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
              </p>
            </div>
            <Button variant="outline" size="sm" className="bg-white/10 border-white/30 text-white hover:bg-white/20">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 gap-2">
                  <ArrowUpRight className="w-4 h-4" />
                  {t.send}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t.send} PKRC</DialogTitle>
                  <DialogDescription>Send PKRC tokens to another wallet</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div>
                    <Label>{t.recipient}</Label>
                    <Input
                      placeholder="Enter Solana address..."
                      value={recipientAddress}
                      onChange={(e) => setRecipientAddress(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>{t.amount}</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={sendAmount}
                      onChange={(e) => setSendAmount(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleSend} className="w-full bg-emerald-600 hover:bg-emerald-700">
                    {t.sendButton}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 gap-2">
                  <ArrowDownLeft className="w-4 h-4" />
                  {t.receive}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t.receiveTitle}</DialogTitle>
                  <DialogDescription>Scan QR code or copy address to receive payments</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="bg-slate-50 p-8 rounded-lg">
                    <div className="w-48 h-48 mx-auto bg-white rounded-lg flex items-center justify-center border-2 border-slate-200">
                      <QrCode className="w-32 h-32 text-slate-400" />
                    </div>
                  </div>
                  <div>
                    <Label>{t.yourAddress}</Label>
                    <div className="flex gap-2 mt-2">
                      <Input value={address} readOnly className="font-mono text-sm" />
                      <Button onClick={copyAddress} variant="outline" size="sm">
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Button variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 gap-2">
              <History className="w-4 h-4" />
              {t.history}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm text-slate-600">{t.price}</p>
              <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                <TrendingUp className="w-3 h-3 mr-1" />
                +0.02%
              </Badge>
            </div>
            <p className="text-2xl text-slate-900">₨ 1.00</p>
            <p className="text-sm text-slate-500 mt-1">≈ $0.00357 USD</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-slate-600 mb-2">{t.volume24h}</p>
            <p className="text-2xl text-slate-900">₨ 45.2M</p>
            <p className="text-sm text-slate-500 mt-1">≈ $161K USD</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-slate-600 mb-2">{t.reserve}</p>
            <p className="text-2xl text-slate-900">103.5%</p>
            <p className="text-sm text-emerald-600 mt-1">Fully backed + surplus</p>
          </CardContent>
        </Card>
      </div>

      {/* Chart and Transactions */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t.chart}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="#059669"
                  strokeWidth={2}
                  fill="url(#colorBalance)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Transactions */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>{t.recentTransactions}</CardTitle>
              <Button variant="ghost" size="sm" className="text-emerald-600">
                {t.viewAll}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transactions.slice(0, 4).map((tx) => (
                <div key={tx.id} className="flex items-start gap-3 pb-4 border-b last:border-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      tx.type === 'received' ? 'bg-emerald-100' : 'bg-blue-100'
                    }`}
                  >
                    {tx.type === 'received' ? (
                      <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4 text-blue-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <p className="text-sm text-slate-900 capitalize">{tx.type}</p>
                      <p className={`text-sm ${tx.type === 'received' ? 'text-emerald-600' : 'text-slate-900'}`}>
                        {tx.type === 'received' ? '+' : '-'}₨ {tx.amount.toLocaleString()}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {tx.type === 'received' ? `From ${tx.from}` : `To ${tx.to}`}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">{tx.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
