import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSavings } from '../context/SavingsContext';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { TransactionModal } from '../components/TransactionModal';
import { GoalModal } from '../components/GoalModal';
import { ContributeModal } from '../components/ContributeModal';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Target,
  Plus,
  Minus,
  Calendar,
  Clock,
  ChevronRight,
  TrendingUp,
  Percent,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const {
    transactions,
    totalDeposits,
    totalWithdrawals,
    currentBalance,
    primaryGoal,
    goalProgress,
    remainingGoalAmount,
    formatCurrency,
  } = useSavings();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('deposit');
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [contributeModalOpen, setContributeModalOpen] = useState(false);

  const fullName = user?.user_metadata?.full_name || user?.name || user?.email?.split('@')[0] || 'User';

  const handleOpenTransaction = (type) => {
    setModalType(type);
    setModalOpen(true);
  };

  // Recent 5 transactions
  const recentTransactions = transactions.slice(0, 5);

  // Chart data for current month or recent activity
  const chartData = [
    { name: 'Deposits', amount: totalDeposits, fill: '#059669' },
    { name: 'Withdrawals', amount: totalWithdrawals, fill: '#e11d48' },
    { name: 'Net Savings', amount: Math.max(0, currentBalance), fill: '#0284c7' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
              Personal Savings System
            </span>
            <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200">Active</Badge>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">
            Welcome back, {fullName}!
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Signed in as <span className="font-medium text-gray-700">{user?.email}</span> •{' '}
            <Link to="/profile" className="text-emerald-600 hover:text-emerald-700 font-medium hover:underline">
              Manage Profile
            </Link>
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={() => handleOpenTransaction('deposit')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Deposit
          </Button>
          <Button
            onClick={() => handleOpenTransaction('withdrawal')}
            className="bg-rose-600 hover:bg-rose-700 text-white flex items-center shadow-xs"
          >
            <Minus className="w-4 h-4 mr-1.5" />
            Add Withdrawal
          </Button>
          <Button
            onClick={() => setGoalModalOpen(true)}
            variant="secondary"
            className="flex items-center"
          >
            <Target className="w-4 h-4 mr-1.5 text-emerald-600" />
            New Goal
          </Button>
        </div>
      </div>

      {/* SRS Example Display & Key Financial Metrics (SRS Section 4.3) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Savings Balance */}
        <div className="bg-linear-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-10 text-white">
            <Wallet className="w-32 h-32" />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                Current Savings Balance
              </span>
              <div className="p-2 bg-white/20 rounded-xl">
                <Wallet className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-extrabold tracking-tight mt-3">
              {formatCurrency(currentBalance)}
            </p>
          </div>
          <p className="text-xs text-emerald-100 mt-4">
            Total Deposits − Total Withdrawals
          </p>
        </div>

        {/* Total Deposits */}
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Total Deposits
            </span>
            <div className="p-2 bg-emerald-50 rounded-xl">
              <ArrowDownLeft className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {formatCurrency(totalDeposits)}
            </p>
            <p className="text-xs text-emerald-600 mt-1 font-medium flex items-center">
              <TrendingUp className="w-3.5 h-3.5 mr-1" />
              Total funds deposited
            </p>
          </div>
        </div>

        {/* Total Withdrawals */}
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Total Withdrawals
            </span>
            <div className="p-2 bg-rose-50 rounded-xl">
              <ArrowUpRight className="w-5 h-5 text-rose-600" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900 mt-2">
              {formatCurrency(totalWithdrawals)}
            </p>
            <p className="text-xs text-rose-500 mt-1 font-medium flex items-center">
              Total funds withdrawn
            </p>
          </div>
        </div>

        {/* Savings Goal Progress (SRS 4.3) */}
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Active Savings Goal
            </span>
            <div className="p-2 bg-indigo-50 rounded-xl">
              <Target className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <div>
            {primaryGoal ? (
              <>
                <div className="flex items-baseline justify-between mt-1">
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(primaryGoal.targetAmount)}
                  </p>
                  <span className="text-xs font-bold text-emerald-600">
                    {goalProgress}%
                  </span>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-gray-100 rounded-full h-2.5 mt-2 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${goalProgress}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-xs text-gray-500 mt-2">
                  <span>{primaryGoal.goalName}</span>
                  <span className="font-semibold text-gray-700">
                    Rem: {formatCurrency(remainingGoalAmount)}
                  </span>
                </div>
              </>
            ) : (
              <div className="py-2">
                <p className="text-sm text-gray-400">No active savings goal set.</p>
                <button
                  onClick={() => setGoalModalOpen(true)}
                  className="text-xs text-emerald-600 hover:underline mt-1 font-medium block"
                >
                  + Create your first goal
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SRS Section 4.3 Specification Table Showcase */}
      <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              SRS Balance & Goal Calculation Summary
            </h2>
            <p className="text-xs text-gray-500">
              Corresponds directly to Section 4.3 of the Software Requirements Specification.
            </p>
          </div>
          <Badge className="bg-gray-100 text-gray-700">SRS Section 4.3</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-4 py-3">Field</th>
                <th className="px-4 py-3">SRS Benchmark</th>
                <th className="px-4 py-3">Your Live Value</th>
                <th className="px-4 py-3">Calculation Formula</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 font-medium text-gray-800">User</td>
                <td className="px-4 py-3 text-gray-600">ABC</td>
                <td className="px-4 py-3 font-semibold text-emerald-700">{fullName}</td>
                <td className="px-4 py-3 text-xs text-gray-500">Registered account holder</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-gray-800">Total Deposits</td>
                <td className="px-4 py-3 text-gray-600">₹20,000</td>
                <td className="px-4 py-3 font-semibold text-emerald-700">{formatCurrency(totalDeposits)}</td>
                <td className="px-4 py-3 text-xs text-gray-500">Sum of all deposit transactions</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-gray-800">Total Withdrawals</td>
                <td className="px-4 py-3 text-gray-600">₹5,000</td>
                <td className="px-4 py-3 font-semibold text-rose-600">{formatCurrency(totalWithdrawals)}</td>
                <td className="px-4 py-3 text-xs text-gray-500">Sum of all withdrawal transactions</td>
              </tr>
              <tr className="bg-emerald-50/50">
                <td className="px-4 py-3 font-semibold text-emerald-900">Current Savings Balance</td>
                <td className="px-4 py-3 font-semibold text-emerald-900">₹15,000</td>
                <td className="px-4 py-3 font-bold text-emerald-800 text-base">{formatCurrency(currentBalance)}</td>
                <td className="px-4 py-3 text-xs font-mono text-emerald-800">Total Deposits − Total Withdrawals</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-gray-800">Savings Goal</td>
                <td className="px-4 py-3 text-gray-600">₹25,000</td>
                <td className="px-4 py-3 font-semibold text-gray-800">
                  {primaryGoal ? formatCurrency(primaryGoal.targetAmount) : '—'}
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">Target amount set by user</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-gray-800">Goal Progress</td>
                <td className="px-4 py-3 text-gray-600">60%</td>
                <td className="px-4 py-3 font-semibold text-emerald-700">{goalProgress}%</td>
                <td className="px-4 py-3 text-xs font-mono text-gray-500">(Amount Saved ÷ Target Amount) × 100</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-gray-800">Remaining Amount</td>
                <td className="px-4 py-3 text-gray-600">₹10,000</td>
                <td className="px-4 py-3 font-semibold text-gray-800">{formatCurrency(remainingGoalAmount)}</td>
                <td className="px-4 py-3 text-xs font-mono text-gray-500">Target Amount − Amount Saved</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Middle Section: Visual Overview & Primary Goal Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cashflow Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-gray-900">Cashflow Snapshot</h2>
              <p className="text-xs text-gray-500">Deposits, Withdrawals, and Net Balance</p>
            </div>
            <Link
              to="/reports"
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center"
            >
              Detailed Reports <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [formatCurrency(value), 'Amount']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Savings Goal Highlight Card */}
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-gray-900">Savings Goal Progress</h2>
              <Link to="/goals" className="text-xs text-emerald-600 hover:underline">
                View All
              </Link>
            </div>

            {primaryGoal ? (
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50/70 rounded-xl border border-emerald-100">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-950 text-sm">{primaryGoal.goalName}</span>
                    <Badge className="bg-emerald-200 text-emerald-800 text-[10px]">
                      {primaryGoal.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-xs text-emerald-700">Target</span>
                    <span className="text-sm font-bold text-emerald-900">
                      {formatCurrency(primaryGoal.targetAmount)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="text-xs text-emerald-700">Saved</span>
                    <span className="text-sm font-bold text-emerald-900">
                      {formatCurrency(primaryGoal.currentAmount || 0)}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="text-xs text-emerald-700">Remaining</span>
                    <span className="text-sm font-bold text-rose-600">
                      {formatCurrency(remainingGoalAmount)}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-emerald-200/60 rounded-full h-3 mt-3 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${goalProgress}%` }}
                    />
                  </div>
                  <p className="text-right text-xs font-bold text-emerald-800 mt-1">
                    {goalProgress}% Reached
                  </p>
                </div>

                {primaryGoal.targetDate && (
                  <div className="flex items-center text-xs text-gray-500">
                    <Calendar className="w-3.5 h-3.5 mr-1 text-gray-400" />
                    Target Date: {primaryGoal.targetDate}
                  </div>
                )}

                <Button
                  onClick={() => setContributeModalOpen(true)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center text-sm py-2"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Contribute to this Goal
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <Target className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-600 font-medium">No goals created yet</p>
                <p className="text-xs text-gray-400 mt-1">
                  Set a target to keep track of your savings milestones.
                </p>
                <Button onClick={() => setGoalModalOpen(true)} className="mt-4" variant="primary">
                  Create Goal
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions Table (TC08) */}
      <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-gray-900">Recent Transactions</h2>
            <p className="text-xs text-gray-500">Your latest deposits and withdrawals</p>
          </div>
          <Link
            to="/transactions"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center"
          >
            View All ({transactions.length}) <ChevronRight className="w-4 h-4 ml-0.5" />
          </Link>
        </div>

        {recentTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-sm">
              <thead>
                <tr className="text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Description</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="py-3 px-3">
                      {tx.type === 'deposit' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <ArrowDownLeft className="w-3 h-3 mr-1" />
                          Deposit
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                          <ArrowUpRight className="w-3 h-3 mr-1" />
                          Withdrawal
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-gray-600 text-xs font-mono">{tx.date}</td>
                    <td className="py-3 px-3 text-gray-800 font-medium">{tx.category}</td>
                    <td className="py-3 px-3 text-gray-500 text-xs truncate max-w-xs">{tx.description}</td>
                    <td
                      className={`py-3 px-3 text-right font-semibold ${
                        tx.type === 'deposit' ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {tx.type === 'deposit' ? '+' : '-'} {formatCurrency(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 text-sm">
            No transactions yet. Click "+ Add Deposit" above to begin tracking.
          </div>
        )}
      </div>

      {/* Modals */}
      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialType={modalType}
      />
      <GoalModal
        isOpen={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
      />
      {primaryGoal && (
        <ContributeModal
          isOpen={contributeModalOpen}
          onClose={() => setContributeModalOpen(false)}
          goal={primaryGoal}
        />
      )}
    </div>
  );
}
