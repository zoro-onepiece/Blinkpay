import { useState } from 'react';
import { Language } from '../App';
import { useWallet } from '../hooks/useWallet';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Vote,
  Plus,
  ThumbsUp,
  ThumbsDown,
  Users,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
} from 'lucide-react';
import { toast } from 'sonner';

interface DAOPageProps {
  language: Language;
}

const translations = {
  en: {
    title: 'DAO Governance',
    subtitle: 'Shape the future of Paydar together',
    createProposal: 'Create Proposal',
    activeProposals: 'Active Proposals',
    closedProposals: 'Closed Proposals',
    myVotes: 'My Votes',
    proposalTitle: 'Proposal Title',
    proposalDescription: 'Description',
    votingPeriod: 'Voting Period',
    submit: 'Submit Proposal',
    voteFor: 'Vote For',
    voteAgainst: 'Vote Against',
    votingPower: 'Your Voting Power',
    totalVotes: 'Total Votes',
    quorum: 'Quorum',
    timeRemaining: 'Time Remaining',
    status: {
      active: 'Active',
      passed: 'Passed',
      rejected: 'Rejected',
      pending: 'Pending',
    },
    stats: {
      totalProposals: 'Total Proposals',
      activeVoters: 'Active Voters',
      treasury: 'Treasury Balance',
      participation: 'Participation Rate',
    },
    days: 'days',
    hours: 'hours',
    noProposals: 'No proposals available',
  },
  ur: {
    title: 'ڈی اے او گورننس',
    subtitle: 'مل کر پیدار کے مستقبل کی تشکیل کریں',
    createProposal: 'تجویز بنائیں',
    activeProposals: 'فعال تجاویز',
    closedProposals: 'بند تجاویز',
    myVotes: 'میرے ووٹ',
    proposalTitle: 'تجویز کا عنوان',
    proposalDescription: 'تفصیل',
    votingPeriod: 'ووٹنگ کی مدت',
    submit: 'تجویز جمع کرائیں',
    voteFor: 'حق میں ووٹ',
    voteAgainst: 'خلاف ووٹ',
    votingPower: 'آپ کی ووٹنگ طاقت',
    totalVotes: 'کل ووٹ',
    quorum: 'کورم',
    timeRemaining: 'باقی وقت',
    status: {
      active: 'فعال',
      passed: 'منظور',
      rejected: 'مسترد',
      pending: 'زیر التواء',
    },
    stats: {
      totalProposals: 'کل تجاویز',
      activeVoters: 'فعال ووٹرز',
      treasury: 'خزانے کا بیلنس',
      participation: 'شرکت کی شرح',
    },
    days: 'دن',
    hours: 'گھنٹے',
    noProposals: 'کوئی تجاویز دستیاب نہیں',
  },
};

const mockProposals = [
  {
    id: 'PROP-001',
    title: 'Reduce Transaction Fees by 0.05%',
    description:
      'This proposal aims to reduce transaction fees from 0.1% to 0.05% to make Paydar more competitive in the market and increase adoption among merchants.',
    proposer: 'DYw8jC...x9K2',
    votesFor: 125000,
    votesAgainst: 45000,
    totalVotes: 170000,
    quorum: 100000,
    status: 'active',
    timeRemaining: '2 days 14 hours',
    createdAt: '2025-10-08',
  },
  {
    id: 'PROP-002',
    title: 'Integrate with Major Pakistani Banks',
    description:
      'Proposal to establish partnerships with HBL, MCB, and UBL for direct bank account integration, enabling easier fiat on/off ramps.',
    proposer: 'FnM2kL...p8Q1',
    votesFor: 185000,
    votesAgainst: 32000,
    totalVotes: 217000,
    quorum: 100000,
    status: 'active',
    timeRemaining: '4 days 8 hours',
    createdAt: '2025-10-06',
  },
  {
    id: 'PROP-003',
    title: 'Increase Reserve Ratio to 110%',
    description:
      'Strengthen the PKRC backing by increasing the reserve ratio from 103% to 110% to enhance stability and user confidence.',
    proposer: 'Hk9Lp2...m4N7',
    votesFor: 95000,
    votesAgainst: 68000,
    totalVotes: 163000,
    quorum: 100000,
    status: 'active',
    timeRemaining: '1 day 3 hours',
    createdAt: '2025-10-09',
  },
  {
    id: 'PROP-004',
    title: 'Launch Merchant Rewards Program',
    description:
      'Create a rewards program for merchants accepting PKRC, offering cashback and incentives to drive adoption.',
    proposer: 'Jq5Rt8...w1X9',
    votesFor: 145000,
    votesAgainst: 25000,
    totalVotes: 170000,
    quorum: 100000,
    status: 'passed',
    timeRemaining: 'Ended',
    createdAt: '2025-10-01',
  },
];

export function DAOPage({ language }: DAOPageProps) {
  const t = translations[language];
  const { connected, balance } = useWallet();
  const [proposalTitle, setProposalTitle] = useState('');
  const [proposalDescription, setProposalDescription] = useState('');

  const handleCreateProposal = () => {
    if (!proposalTitle || !proposalDescription) {
      toast.error('Please fill in all fields');
      return;
    }
    if (!connected) {
      toast.error('Please connect your wallet first');
      return;
    }
    toast.success('Proposal submitted successfully!');
    setProposalTitle('');
    setProposalDescription('');
  };

  const handleVote = (proposalId: string, support: boolean) => {
    if (!connected) {
      toast.error('Please connect your wallet first');
      return;
    }
    toast.success(support ? 'Voted in favor!' : 'Voted against!');
  };

  const votingPower = connected ? Math.floor(balance / 100) : 0;

  const activeProposals = mockProposals.filter((p) => p.status === 'active');
  const closedProposals = mockProposals.filter((p) => p.status !== 'active');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <Badge className="bg-blue-100 text-blue-700 border-blue-200">
            <Clock className="w-3 h-3 mr-1" />
            {t.status.active}
          </Badge>
        );
      case 'passed':
        return (
          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            {t.status.passed}
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-red-100 text-red-700 border-red-200">
            <XCircle className="w-3 h-3 mr-1" />
            {t.status.rejected}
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
                {t.createProposal}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{t.createProposal}</DialogTitle>
                <DialogDescription>Submit a proposal for the community to vote on</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>{t.proposalTitle}</Label>
                  <Input
                    placeholder="Enter proposal title..."
                    value={proposalTitle}
                    onChange={(e) => setProposalTitle(e.target.value)}
                  />
                </div>
                <div>
                  <Label>{t.proposalDescription}</Label>
                  <Textarea
                    placeholder="Describe your proposal in detail..."
                    rows={6}
                    value={proposalDescription}
                    onChange={(e) => setProposalDescription(e.target.value)}
                  />
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600 mb-2">
                    Creating a proposal requires 10,000 PKRC voting power
                  </p>
                  <p className="text-sm text-slate-900">
                    Your current voting power: <span className="text-emerald-600">{votingPower.toLocaleString()}</span>
                  </p>
                </div>
                <Button
                  onClick={handleCreateProposal}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                  disabled={votingPower < 10000}
                >
                  {t.submit}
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
              <p className="text-sm text-slate-600">{t.stats.totalProposals}</p>
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <FileText className="w-4 h-4 text-blue-600" />
              </div>
            </div>
            <p className="text-2xl text-slate-900">24</p>
            <p className="text-sm text-slate-500 mt-1">3 active</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-2">
              <p className="text-sm text-slate-600">{t.stats.activeVoters}</p>
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Users className="w-4 h-4 text-emerald-600" />
              </div>
            </div>
            <p className="text-2xl text-slate-900">2,340</p>
            <p className="text-sm text-emerald-600 mt-1">+12% this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-2">
              <p className="text-sm text-slate-600">{t.stats.treasury}</p>
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-amber-600" />
              </div>
            </div>
            <p className="text-2xl text-slate-900">₨ 5.2M</p>
            <p className="text-sm text-slate-500 mt-1">Multi-sig secured</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-2">
              <p className="text-sm text-slate-600">{t.stats.participation}</p>
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Vote className="w-4 h-4 text-emerald-600" />
              </div>
            </div>
            <p className="text-2xl text-slate-900">68%</p>
            <p className="text-sm text-slate-500 mt-1">Above target</p>
          </CardContent>
        </Card>
      </div>

      {/* Voting Power Card */}
      {connected && (
        <Card className="mb-8 bg-gradient-to-br from-emerald-50 to-blue-50 border-emerald-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">{t.votingPower}</p>
                <p className="text-3xl text-slate-900">{votingPower.toLocaleString()}</p>
                <p className="text-sm text-slate-600 mt-1">
                  Based on your PKRC balance: {balance.toLocaleString()} PKRC
                </p>
              </div>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-600 to-blue-900 flex items-center justify-center">
                <Vote className="w-8 h-8 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Proposals Tabs */}
      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="active">
            {t.activeProposals} ({activeProposals.length})
          </TabsTrigger>
          <TabsTrigger value="closed">
            {t.closedProposals} ({closedProposals.length})
          </TabsTrigger>
        </TabsList>

        {/* Active Proposals */}
        <TabsContent value="active" className="space-y-4">
          {activeProposals.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Vote className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600">{t.noProposals}</p>
              </CardContent>
            </Card>
          ) : (
            activeProposals.map((proposal) => {
              const forPercentage = (proposal.votesFor / proposal.totalVotes) * 100;
              const againstPercentage = (proposal.votesAgainst / proposal.totalVotes) * 100;
              const quorumMet = proposal.totalVotes >= proposal.quorum;

              return (
                <Card key={proposal.id} className="border-emerald-200">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <CardTitle className="text-lg">{proposal.title}</CardTitle>
                          {getStatusBadge(proposal.status)}
                        </div>
                        <p className="text-sm text-slate-600">
                          Proposed by {proposal.proposer} · {proposal.createdAt}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <p className="text-slate-700">{proposal.description}</p>

                    {/* Voting Stats */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-600">{t.totalVotes}</span>
                        <span className="text-slate-900">{proposal.totalVotes.toLocaleString()}</span>
                      </div>

                      {/* For Votes */}
                      <div>
                        <div className="flex justify-between items-center text-sm mb-2">
                          <span className="text-emerald-700">For</span>
                          <span className="text-emerald-700">
                            {proposal.votesFor.toLocaleString()} ({forPercentage.toFixed(1)}%)
                          </span>
                        </div>
                        <Progress value={forPercentage} className="h-2 bg-slate-200">
                          <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${forPercentage}%` }} />
                        </Progress>
                      </div>

                      {/* Against Votes */}
                      <div>
                        <div className="flex justify-between items-center text-sm mb-2">
                          <span className="text-red-700">Against</span>
                          <span className="text-red-700">
                            {proposal.votesAgainst.toLocaleString()} ({againstPercentage.toFixed(1)}%)
                          </span>
                        </div>
                        <Progress value={againstPercentage} className="h-2 bg-slate-200">
                          <div className="h-full bg-red-600 rounded-full" style={{ width: `${againstPercentage}%` }} />
                        </Progress>
                      </div>

                      {/* Quorum */}
                      <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                        <span className="text-sm text-slate-600">{t.quorum}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-slate-900">{proposal.quorum.toLocaleString()}</span>
                          {quorumMet ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Clock className="w-4 h-4 text-amber-600" />
                          )}
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-600">{t.timeRemaining}</span>
                        <span className="text-slate-900">{proposal.timeRemaining}</span>
                      </div>
                    </div>

                    {/* Vote Buttons */}
                    {connected && (
                      <div className="flex gap-3 pt-4 border-t">
                        <Button
                          onClick={() => handleVote(proposal.id, true)}
                          variant="outline"
                          className="flex-1 border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                        >
                          <ThumbsUp className="w-4 h-4 mr-2" />
                          {t.voteFor}
                        </Button>
                        <Button
                          onClick={() => handleVote(proposal.id, false)}
                          variant="outline"
                          className="flex-1 border-red-300 text-red-700 hover:bg-red-50"
                        >
                          <ThumbsDown className="w-4 h-4 mr-2" />
                          {t.voteAgainst}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>

        {/* Closed Proposals */}
        <TabsContent value="closed" className="space-y-4">
          {closedProposals.map((proposal) => {
            const forPercentage = (proposal.votesFor / proposal.totalVotes) * 100;

            return (
              <Card key={proposal.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-lg">{proposal.title}</CardTitle>
                        {getStatusBadge(proposal.status)}
                      </div>
                      <p className="text-sm text-slate-600">
                        Proposed by {proposal.proposer} · {proposal.createdAt}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700 mb-4">{proposal.description}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-slate-600">
                      Final Result: <span className="text-emerald-700">{forPercentage.toFixed(1)}% For</span>
                    </span>
                    <span className="text-slate-600">
                      Total Votes: <span className="text-slate-900">{proposal.totalVotes.toLocaleString()}</span>
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}
