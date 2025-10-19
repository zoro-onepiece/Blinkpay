import { useState } from 'react';
import { Language } from '../App';
import { useWallet } from '../hooks/useWallet';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import {
  Store,
  Plus,
  QrCode,
  DollarSign,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Download,
  Settings,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import { Textarea } from './ui/textarea';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface MerchantPortalProps {
  language: Language;
}

const translations = {
  en: {
    title: 'Merchant Portal',
    subtitle: 'Manage your business payments',
    overview: 'Overview',
    invoices: 'Invoices',
    settlements: 'Settlements',
    analytics: 'Analytics',
    totalRevenue: 'Total Revenue',
    pendingSettlements: 'Pending Settlements',
    activeInvoices: 'Active Invoices',
    monthlyGrowth: 'Monthly Growth',
    createInvoice: 'Create Invoice',
    invoiceNumber: 'Invoice #',
    customer: 'Customer Name',
    amount: 'Amount (PKR)',
    description: 'Description',
    dueDate: 'Due Date',
    status: 'Status',
    actions: 'Actions',
    paid: 'Paid',
    pending: 'Pending',
    overdue: 'Overdue',
    generate: 'Generate Invoice',
    viewQR: 'View QR',
    download: 'Download',
    recentInvoices: 'Recent Invoices',
    settlementHistory: 'Settlement History',
    dailyRevenue: 'Daily Revenue',
    noInvoices: 'No invoices created yet',
    businessName: 'Business Name',
    merchantId: 'Merchant ID',
  },
  ur: {
    title: 'تاجر پورٹل',
    subtitle: 'اپنے کاروبار کی ادائیگیوں کا انتظام کریں',
    overview: 'جائزہ',
    invoices: 'انوائسز',
    settlements: 'تصفیات',
    analytics: 'تجزیات',
    totalRevenue: 'کل آمدنی',
    pendingSettlements: 'زیر التواء تصفیات',
    activeInvoices: 'فعال انوائسز',
    monthlyGrowth: 'ماہانہ ترقی',
    createInvoice: 'انوائس بنائیں',
    invoiceNumber: 'انوائس #',
    customer: 'گاہک کا نام',
    amount: 'رقم (PKR)',
    description: 'تفصیل',
    dueDate: 'مقررہ تاریخ',
    status: 'حیثیت',
    actions: 'اعمال',
    paid: 'ادا شدہ',
    pending: 'زیر التواء',
    overdue: 'مدت ختم',
    generate: 'انوائس تیار کریں',
    viewQR: 'QR دیکھیں',
    download: 'ڈاؤن لوڈ',
    recentInvoices: 'حالیہ انوائسز',
    settlementHistory: 'تصفیے کی تاریخ',
    dailyRevenue: 'روزانہ آمدنی',
    noInvoices: 'ابھی تک کوئی انوائس نہیں بنائی گئی',
    businessName: 'کاروبار کا نام',
    merchantId: 'تاجر آئی ڈی',
  },
};

const mockInvoices = [
  {
    id: 'INV-001',
    customer: 'Ali Ahmed',
    amount: 15000,
    status: 'paid',
    dueDate: '2025-10-15',
    createdAt: '2025-10-05',
  },
  {
    id: 'INV-002',
    customer: 'Fatima Khan',
    amount: 8500,
    status: 'pending',
    dueDate: '2025-10-12',
    createdAt: '2025-10-08',
  },
  {
    id: 'INV-003',
    customer: 'Hassan Raza',
    amount: 22000,
    status: 'paid',
    dueDate: '2025-10-18',
    createdAt: '2025-10-09',
  },
  {
    id: 'INV-004',
    customer: 'Ayesha Malik',
    amount: 12000,
    status: 'overdue',
    dueDate: '2025-10-08',
    createdAt: '2025-10-02',
  },
];

const revenueData = [
  { date: 'Oct 4', revenue: 45000 },
  { date: 'Oct 5', revenue: 52000 },
  { date: 'Oct 6', revenue: 48000 },
  { date: 'Oct 7', revenue: 61000 },
  { date: 'Oct 8', revenue: 55000 },
  { date: 'Oct 9', revenue: 68000 },
  { date: 'Oct 10', revenue: 72000 },
];

export function MerchantPortal({ language }: MerchantPortalProps) {
  const t = translations[language];
  const { connected } = useWallet();
  const [customerName, setCustomerName] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('');
  const [invoiceDescription, setInvoiceDescription] = useState('');

  if (!connected) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <Store className="w-8 h-8 text-emerald-600" />
            </div>
            <h3 className="text-slate-900 mb-2">Connect Your Wallet</h3>
            <p className="text-slate-600">Please connect your wallet to access the merchant portal.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleCreateInvoice = () => {
    if (!customerName || !invoiceAmount) {
      toast.error('Please fill in all required fields');
      return;
    }
    toast.success('Invoice created successfully!');
    setCustomerName('');
    setInvoiceAmount('');
    setInvoiceDescription('');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return (
          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            {t.paid}
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-amber-100 text-amber-700 border-amber-200">
            <Clock className="w-3 h-3 mr-1" />
            {t.pending}
          </Badge>
        );
      case 'overdue':
        return (
          <Badge className="bg-red-100 text-red-700 border-red-200">
            <XCircle className="w-3 h-3 mr-1" />
            {t.overdue}
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-slate-900 mb-2">{t.title}</h1>
            <p className="text-slate-600">{t.subtitle}</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700">
                <Plus className="w-4 h-4" />
                {t.createInvoice}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t.createInvoice}</DialogTitle>
                <DialogDescription>Create a new invoice for your customer</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>{t.customer}</Label>
                  <Input
                    placeholder="Enter customer name..."
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div>
                  <Label>{t.amount}</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={invoiceAmount}
                    onChange={(e) => setInvoiceAmount(e.target.value)}
                  />
                </div>
                <div>
                  <Label>{t.description}</Label>
                  <Textarea
                    placeholder="Invoice description..."
                    value={invoiceDescription}
                    onChange={(e) => setInvoiceDescription(e.target.value)}
                  />
                </div>
                <Button onClick={handleCreateInvoice} className="w-full bg-emerald-600 hover:bg-emerald-700">
                  {t.generate}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-2">
              <p className="text-sm text-slate-600">{t.totalRevenue}</p>
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-emerald-600" />
              </div>
            </div>
            <p className="text-2xl text-slate-900">₨ 401K</p>
            <p className="text-sm text-emerald-600 mt-1">+12.5% this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-2">
              <p className="text-sm text-slate-600">{t.pendingSettlements}</p>
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
            </div>
            <p className="text-2xl text-slate-900">₨ 20.5K</p>
            <p className="text-sm text-slate-500 mt-1">2 invoices</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-2">
              <p className="text-sm text-slate-600">{t.activeInvoices}</p>
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <FileText className="w-4 h-4 text-blue-600" />
              </div>
            </div>
            <p className="text-2xl text-slate-900">12</p>
            <p className="text-sm text-slate-500 mt-1">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-2">
              <p className="text-sm text-slate-600">{t.monthlyGrowth}</p>
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
            </div>
            <p className="text-2xl text-slate-900">+18.2%</p>
            <p className="text-sm text-emerald-600 mt-1">vs last month</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="invoices" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="invoices">{t.invoices}</TabsTrigger>
          <TabsTrigger value="settlements">{t.settlements}</TabsTrigger>
          <TabsTrigger value="analytics">{t.analytics}</TabsTrigger>
        </TabsList>

        {/* Invoices Tab */}
        <TabsContent value="invoices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.recentInvoices}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockInvoices.map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-600 to-blue-900 flex items-center justify-center text-white text-sm">
                        {invoice.id.split('-')[1]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-slate-900">{invoice.customer}</p>
                          {getStatusBadge(invoice.status)}
                        </div>
                        <p className="text-sm text-slate-600">
                          {t.invoiceNumber}
                          {invoice.id} · Due: {invoice.dueDate}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-900">₨ {invoice.amount.toLocaleString()}</p>
                        <p className="text-sm text-slate-500">{invoice.createdAt}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <QrCode className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Payment QR Code</DialogTitle>
                            <DialogDescription>Customer can scan this QR code to pay</DialogDescription>
                          </DialogHeader>
                          <div className="pt-4">
                            <div className="bg-slate-50 p-8 rounded-lg">
                              <div className="w-64 h-64 mx-auto bg-white rounded-lg flex items-center justify-center border-2 border-slate-200">
                                <QrCode className="w-48 h-48 text-slate-400" />
                              </div>
                            </div>
                            <div className="mt-4 p-4 bg-emerald-50 rounded-lg">
                              <p className="text-sm text-slate-700 mb-1">Invoice: {invoice.id}</p>
                              <p className="text-sm text-slate-700 mb-1">Amount: ₨ {invoice.amount.toLocaleString()}</p>
                              <p className="text-sm text-slate-700">Customer: {invoice.customer}</p>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settlements Tab */}
        <TabsContent value="settlements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.settlementHistory}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { date: '2025-10-09', amount: 68000, status: 'completed', txCount: 12 },
                  { date: '2025-10-08', amount: 55000, status: 'completed', txCount: 9 },
                  { date: '2025-10-07', amount: 61000, status: 'completed', txCount: 11 },
                  { date: '2025-10-06', amount: 48000, status: 'pending', txCount: 8 },
                ].map((settlement, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="text-slate-900">{settlement.date}</p>
                      <p className="text-sm text-slate-600">{settlement.txCount} transactions</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-900">₨ {settlement.amount.toLocaleString()}</p>
                      {settlement.status === 'completed' ? (
                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 mt-1">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Settled
                        </Badge>
                      ) : (
                        <Badge className="bg-amber-100 text-amber-700 border-amber-200 mt-1">
                          <Clock className="w-3 h-3 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.dailyRevenue}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={revenueData}>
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
                  <Bar dataKey="revenue" fill="#059669" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
