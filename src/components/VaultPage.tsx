import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import {
  VAULT_CONFIG,
  CollateralType,
  calculateMaxMintable,
  getVaultStatus,
  formatCollateralRatio,
  formatStabilityFee,
} from '../config/vault';
import { formatPKRC } from '../config/token';
import { AlertTriangle, TrendingUp, Lock, Unlock } from 'lucide-react';
import { useVaultContext, UserVault } from '../contexts/VaultContext';

interface VaultPageProps {
  language: 'en' | 'ur';
}

const translations = {
  en: {
    title: 'PKRC Vaults',
    subtitle: 'Deposit collateral to mint PKRC stablecoin',
    createVault: 'Create Vault',
    myVaults: 'My Vaults',
    allVaults: 'All Vaults',
    statistics: 'Statistics',
    collateral: 'Collateral',
    deposited: 'Deposited',
    debt: 'Debt',
    healthRatio: 'Health Ratio',
    stabilityFee: 'Stability Fee',
    mintPKRC: 'Mint PKRC',
    repayPKRC: 'Repay PKRC',
    depositMore: 'Deposit More',
    withdraw: 'Withdraw',
    minRatio: 'Min Collateral Ratio',
    liquidationRatio: 'Liquidation Ratio',
    available: 'Available to Mint',
    selectCollateral: 'Select Collateral Type',
    depositAmount: 'Deposit Amount',
    mintAmount: 'Mint Amount',
    totalCollateral: 'Total Collateral Value',
    totalDebt: 'Total PKRC Debt',
    globalRatio: 'Global Collateral Ratio',
    activeVaults: 'Active Vaults',
    liquidate: 'Liquidate',
    close: 'Close',
    vaultStatus: 'Vault Status',
    warning: 'Warning',
    safe: 'Safe',
    danger: 'Danger',
    liquidatable: 'Liquidatable',
    noVaults: 'You have no vaults yet. Create one to start minting PKRC.',
    howItWorks: 'How Vaults Work',
    step1: 'Deposit collateral (SOL, USDC, etc.)',
    step2: 'Mint PKRC up to your collateral ratio limit',
    step3: 'Maintain health ratio above liquidation threshold',
    step4: 'Repay PKRC + stability fees to unlock collateral',
  },
  ur: {
    title: 'پی کے آر سی والٹس',
    subtitle: 'پی کے آر سی اسٹیبل کوائن بنانے کے لیے کولیٹرل جمع کریں',
    createVault: 'والٹ بنائیں',
    myVaults: 'میری والٹس',
    allVaults: 'تمام والٹس',
    statistics: 'اعدادوشمار',
    collateral: 'کولیٹرل',
    deposited: 'جمع شدہ',
    debt: 'قرض',
    healthRatio: 'صحت کا تناسب',
    stabilityFee: 'استحکام فیس',
    mintPKRC: 'پی کے آر سی بنائیں',
    repayPKRC: 'پی کے آر سی ادا کریں',
    depositMore: 'مزید جمع کریں',
    withdraw: 'نکالیں',
    minRatio: 'کم از کم کولیٹرل تناسب',
    liquidationRatio: 'لیکویڈیشن تناسب',
    available: 'بنانے کے لیے دستیاب',
    selectCollateral: 'کولیٹرل کی قسم منتخب کریں',
    depositAmount: 'جمع کی رقم',
    mintAmount: 'بنانے کی رقم',
    totalCollateral: 'کل کولیٹرل ویلیو',
    totalDebt: 'کل پی کے آر سی قرض',
    globalRatio: 'عالمی کولیٹرل تناسب',
    activeVaults: 'فعال والٹس',
    liquidate: 'لیکویڈیٹ کریں',
    close: 'بند کریں',
    vaultStatus: 'والٹ کی حیثیت',
    warning: 'انتباہ',
    safe: 'محفوظ',
    danger: 'خطرہ',
    liquidatable: 'لیکویڈیٹ ہو سکتا ہے',
    noVaults: 'آپ کے پاس ابھی کوئی والٹ نہیں ہے۔ پی کے آر سی بنانے کے لیے ایک بنائیں۔',
    howItWorks: 'والٹس کیسے کام کرتی ہیں',
    step1: 'کولیٹرل جمع کریں (SOL، USDC وغیرہ)',
    step2: 'اپنے کولیٹرل تناسب کی حد تک پی کے آر سی بنائیں',
    step3: 'صحت کا تناسب لیکویڈیشن حد سے اوپر برقرار رکھیں',
    step4: 'کولیٹرل کھولنے کے لیے پی کے آر سی + استحکام فیس ادا کریں',
  },
};

export default function VaultPage({ language }: VaultPageProps) {
  const t = translations[language];
  const { vaults, addVault, updateVault, getTotalMinted, getVaultCount } = useVaultContext();
  const [selectedCollateral, setSelectedCollateral] = useState<CollateralType>(
    VAULT_CONFIG.collateralTypes[0]
  );
  const [depositAmount, setDepositAmount] = useState('');
  const [mintAmount, setMintAmount] = useState('');

  const vaultStats = {
    totalCollateralValue: 25000000,
    totalDebt: getTotalMinted(),
    globalCollateralRatio: 166,
    activeVaults: getVaultCount(),
  };

  const calculateDemoPrice = (symbol: string): number => {
    const prices: Record<string, number> = {
      SOL: 100,
      USDC: 1,
      mSOL: 105,
    };
    return prices[symbol] || 0;
  };

  const handleCreateVault = () => {
    const deposit = parseFloat(depositAmount);
    const mint = parseFloat(mintAmount);
    
    if (!deposit || deposit <= 0) {
      alert('Please enter a valid deposit amount');
      return;
    }
    
    if (!mint || mint <= 0) {
      alert('Please enter a valid mint amount');
      return;
    }

    const price = calculateDemoPrice(selectedCollateral.symbol);
    const collateralValue = deposit * price;
    const maxMintable = calculateMaxMintable(collateralValue, selectedCollateral.minCollateralRatio);

    if (mint > maxMintable) {
      alert(`Cannot mint more than ${formatPKRC(maxMintable)} with this collateral`);
      return;
    }

    const healthRatio = (collateralValue / mint) * 100;

    const newVault: UserVault = {
      owner: 'Demo User',
      collateralMint: selectedCollateral.mint,
      collateralAmount: deposit,
      debtAmount: mint,
      healthRatio: healthRatio,
      stabilityFeeRate: selectedCollateral.stabilityFee,
      lastFeeUpdate: Date.now() / 1000,
      accumulatedFees: 0,
    };

    addVault(newVault);
    setDepositAmount('');
    setMintAmount('');
    alert(`Successfully created vault! Deposited ${deposit} ${selectedCollateral.symbol}, Minted ${formatPKRC(mint)}`);
  };

  const handleMintPKRC = (vaultIndex: number) => {
    const amount = prompt('How much PKRC do you want to mint?');
    if (!amount || parseFloat(amount) <= 0) return;

    const mintAmt = parseFloat(amount);
    const vault = vaults[vaultIndex];
    const collateral = VAULT_CONFIG.collateralTypes.find((c) => c.mint === vault.collateralMint)!;
    const price = calculateDemoPrice(collateral.symbol);
    const collateralValue = vault.collateralAmount * price;
    const newDebt = vault.debtAmount + mintAmt;
    const newHealthRatio = (collateralValue / newDebt) * 100;

    if (newHealthRatio < collateral.minCollateralRatio) {
      alert(`Cannot mint! Would drop health ratio below minimum (${collateral.minCollateralRatio}%)`);
      return;
    }

    const updatedVault = {
      ...vault,
      debtAmount: newDebt,
      healthRatio: newHealthRatio,
    };

    updateVault(vaultIndex, updatedVault);
    alert(`Successfully minted ${formatPKRC(mintAmt)}! New health ratio: ${newHealthRatio.toFixed(0)}%`);
  };

  const handleRepayPKRC = (vaultIndex: number) => {
    const amount = prompt('How much PKRC do you want to repay?');
    if (!amount || parseFloat(amount) <= 0) return;

    const repayAmt = parseFloat(amount);
    const vault = vaults[vaultIndex];

    if (repayAmt > vault.debtAmount + vault.accumulatedFees) {
      alert('Cannot repay more than total debt + fees');
      return;
    }

    const collateral = VAULT_CONFIG.collateralTypes.find((c) => c.mint === vault.collateralMint)!;
    const price = calculateDemoPrice(collateral.symbol);
    const collateralValue = vault.collateralAmount * price;

    let remainingRepay = repayAmt;
    let newFees = vault.accumulatedFees;
    let newDebt = vault.debtAmount;

    // First pay off fees
    if (remainingRepay > 0 && newFees > 0) {
      const feePayment = Math.min(remainingRepay, newFees);
      newFees -= feePayment;
      remainingRepay -= feePayment;
    }

    // Then pay off debt
    if (remainingRepay > 0) {
      newDebt -= remainingRepay;
    }

    const newHealthRatio = newDebt > 0 ? (collateralValue / newDebt) * 100 : 999;

    const updatedVault = {
      ...vault,
      debtAmount: newDebt,
      accumulatedFees: newFees,
      healthRatio: newHealthRatio,
    };

    updateVault(vaultIndex, updatedVault);
    alert(`Successfully repaid ${formatPKRC(repayAmt)}! New debt: ${formatPKRC(newDebt)}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{t.title}</h1>
          <p className="text-gray-600 dark:text-gray-300">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-500">{t.totalCollateral}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPKRC(vaultStats.totalCollateralValue)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-500">{t.totalDebt}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPKRC(vaultStats.totalDebt)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-500">{t.globalRatio}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vaultStats.globalCollateralRatio}%</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-500">{t.activeVaults}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vaultStats.activeVaults.toLocaleString()}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="my-vaults" className="space-y-6">
          <TabsList>
            <TabsTrigger value="my-vaults">{t.myVaults}</TabsTrigger>
            <TabsTrigger value="create">{t.createVault}</TabsTrigger>
            <TabsTrigger value="how-it-works">{t.howItWorks}</TabsTrigger>
          </TabsList>

          <TabsContent value="my-vaults" className="space-y-4">
            {vaults.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-gray-500 py-8">{t.noVaults}</div>
                </CardContent>
              </Card>
            ) : (
              vaults.map((vault, index) => {
                const collateral = VAULT_CONFIG.collateralTypes.find(
                  (c) => c.mint === vault.collateralMint
                )!;
                const price = calculateDemoPrice(collateral.symbol);
                const collateralValue = vault.collateralAmount * price;
                const status = getVaultStatus(vault.healthRatio, collateral.liquidationRatio);

                return (
                  <Card key={index}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            <span className="text-2xl">{collateral.icon}</span>
                            {collateral.name} Vault
                          </CardTitle>
                          <CardDescription>
                            {vault.collateralAmount} {collateral.symbol} • ${collateralValue.toFixed(2)}
                          </CardDescription>
                        </div>
                        <Badge className={status.color}>{status.status.toUpperCase()}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {status.status !== 'safe' && (
                        <Alert variant="destructive">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>{status.message}</AlertDescription>
                        </Alert>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <div className="text-sm text-gray-500">{t.deposited}</div>
                          <div className="text-lg font-semibold">
                            {vault.collateralAmount} {collateral.symbol}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">{t.debt}</div>
                          <div className="text-lg font-semibold">{formatPKRC(vault.debtAmount)}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">{t.healthRatio}</div>
                          <div className={`text-lg font-semibold ${status.color}`}>
                            {formatCollateralRatio(vault.healthRatio)}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">{t.stabilityFee}</div>
                          <div className="text-lg font-semibold">
                            {formatStabilityFee(vault.stabilityFeeRate)}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{t.vaultStatus}</span>
                          <span className={status.color}>{status.message}</span>
                        </div>
                        <Progress
                          value={(vault.healthRatio / 200) * 100}
                          className={
                            vault.healthRatio >= 150 ? 'bg-green-200' : vault.healthRatio >= 125 ? 'bg-yellow-200' : 'bg-red-200'
                          }
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button onClick={() => handleMintPKRC(index)} className="flex-1">
                          <Lock className="mr-2 h-4 w-4" />
                          {t.mintPKRC}
                        </Button>
                        <Button onClick={() => handleRepayPKRC(index)} variant="outline" className="flex-1">
                          <Unlock className="mr-2 h-4 w-4" />
                          {t.repayPKRC}
                        </Button>
                      </div>

                      {vault.accumulatedFees > 0 && (
                        <div className="text-sm text-orange-600">
                          Accumulated fees: {formatPKRC(vault.accumulatedFees)}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>

          <TabsContent value="create" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t.createVault}</CardTitle>
                <CardDescription>{t.selectCollateral}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {VAULT_CONFIG.collateralTypes
                    .filter((c) => c.enabled)
                    .map((collateral) => (
                      <Card
                        key={collateral.mint}
                        className={`cursor-pointer transition-all ${
                          selectedCollateral.mint === collateral.mint
                            ? 'ring-2 ring-emerald-500'
                            : 'hover:ring-1 hover:ring-gray-300'
                        }`}
                        onClick={() => setSelectedCollateral(collateral)}
                      >
                        <CardContent className="pt-6">
                          <div className="text-center">
                            <div className="text-4xl mb-2">{collateral.icon}</div>
                            <div className="font-semibold">{collateral.name}</div>
                            <div className="text-sm text-gray-500">{collateral.symbol}</div>
                            <div className="mt-4 space-y-1 text-xs">
                              <div>Min Ratio: {collateral.minCollateralRatio}%</div>
                              <div>Stability Fee: {formatStabilityFee(collateral.stabilityFee)}</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">{t.depositAmount}</label>
                    <Input
                      type="number"
                      placeholder={`0.00 ${selectedCollateral.symbol}`}
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">{t.mintAmount}</label>
                    <Input
                      type="number"
                      placeholder="0.00 PKRC"
                      value={mintAmount}
                      onChange={(e) => setMintAmount(e.target.value)}
                    />
                    {depositAmount && (
                      <div className="mt-2 text-sm text-gray-500">
                        {t.available}:{' '}
                        {formatPKRC(
                          calculateMaxMintable(
                            parseFloat(depositAmount) * calculateDemoPrice(selectedCollateral.symbol),
                            selectedCollateral.minCollateralRatio
                          )
                        )}
                      </div>
                    )}
                  </div>

                  <Alert>
                    <TrendingUp className="h-4 w-4" />
                    <AlertDescription>
                      {t.minRatio}: {selectedCollateral.minCollateralRatio}% •{' '}
                      {t.liquidationRatio}: {selectedCollateral.liquidationRatio}%
                    </AlertDescription>
                  </Alert>

                  <Button onClick={handleCreateVault} className="w-full" size="lg">
                    {t.createVault}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="how-it-works">
            <Card>
              <CardHeader>
                <CardTitle>{t.howItWorks}</CardTitle>
                <CardDescription>Understanding PKRC Vaults - DAI-style collateralized lending</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center font-bold">
                        1
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">{t.step1}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Deposit supported assets like SOL or USDC as collateral into a vault.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center font-bold">
                        2
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">{t.step2}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Mint PKRC stablecoin based on your collateral value, maintaining minimum ratio.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center font-bold">
                        3
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">{t.step3}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Monitor your health ratio - if it drops below liquidation threshold, your vault can be liquidated.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center font-bold">
                        4
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">{t.step4}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Repay your PKRC debt plus accrued stability fees to unlock and withdraw your collateral.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <h3 className="font-semibold mb-2">Example: SOL Vault</h3>
                      <div className="text-sm space-y-1">
                        <div>Deposit: 10 SOL @ $100 = $1,000</div>
                        <div>Min Ratio: 150%</div>
                        <div>Max PKRC: $1,000 / 1.5 = 666 PKRC</div>
                        <div>Mint: 500 PKRC</div>
                        <div>Health Ratio: 200% (Safe ✓)</div>
                      </div>
                    </div>

                    <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <h3 className="font-semibold mb-2">Liquidation Example</h3>
                      <div className="text-sm space-y-1">
                        <div>SOL price drops to $70</div>
                        <div>Collateral value: $700</div>
                        <div>Debt: 500 PKRC = $500</div>
                        <div>New Health Ratio: 140%</div>
                        <div className="text-orange-600 font-semibold">Below 150% minimum! Add collateral or repay debt</div>
                      </div>
                    </div>

                    <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                      <h3 className="font-semibold mb-2">Stability Fees</h3>
                      <div className="text-sm space-y-1">
                        <div>SOL Vault: 2% APY</div>
                        <div>USDC Vault: 1% APY</div>
                        <div>Fees compound continuously</div>
                        <div>Paid when repaying PKRC debt</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
