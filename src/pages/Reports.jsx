import React, { useState, useMemo } from 'react';
import { useSavings } from '../context/SavingsContext';
import { Button } from '../components/Button';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  FileText,
  Calendar,
  Printer,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';

const COLORS = ['#059669', '#0284c7', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#64748b'];

export function Reports() {
  const { categories, getReport, formatCurrency } = useSavings();

  // Date range state
  const defaultDates = useMemo(() => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];
    return { firstDay, lastDay };
  }, []);

  const [startDate, setStartDate] = useState(defaultDates.firstDay);
  const [endDate, setEndDate] = useState(defaultDates.lastDay);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activePreset, setActivePreset] = useState('this_month');

  // Handle Preset Ranges
  const handlePreset = (preset) => {
    setActivePreset(preset);
    const now = new Date();
    if (preset === 'this_month') {
      setStartDate(new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]);
      setEndDate(new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0]);
    } else if (preset === 'last_30_days') {
      const past30 = new Date();
      past30.setDate(past30.getDate() - 30);
      setStartDate(past30.toISOString().split('T')[0]);
      setEndDate(now.toISOString().split('T')[0]);
    } else if (preset === 'this_year') {
      setStartDate(new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0]);
      setEndDate(new Date(now.getFullYear(), 11, 31).toISOString().split('T')[0]);
    } else if (preset === 'all_time') {
      setStartDate('');
      setEndDate('');
    }
  };

  // Generate Report (TC11)
  const report = useMemo(() => {
    return getReport(startDate, endDate, selectedCategory);
  }, [getReport, startDate, endDate, selectedCategory]);

  const {
    filteredTransactions,
    periodDeposits,
    periodWithdrawals,
    netSavings,
    transactionCount,
    averageTransaction,
    categoryBreakdown,
  } = report;

  // Chart data: Deposits vs Withdrawals comparison
  const comparisonData = [
    { name: 'Total Deposits', amount: periodDeposits, fill: '#059669' },
    { name: 'Total Withdrawals', amount: periodWithdrawals, fill: '#e11d48' },
    { name: 'Net Savings', amount: Math.max(0, netSavings), fill: '#0284c7' },
  ];

  // Print report
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 print:p-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Savings Summaries & Reports</h1>
          <p className="text-sm text-gray-500 mt-1">
            Generate period-specific summaries, analysis, and visual expense breakdown (TC11).
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Button onClick={handlePrint} variant="secondary" className="flex items-center">
            <Printer className="w-4 h-4 mr-1.5" />
            Print Report
          </Button>
        </div>
      </div>

      {/* Date Range & Category Filter Controls (TC11) */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div className="flex items-center space-x-2 text-sm font-semibold text-gray-800">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span>Select Reporting Period</span>
          </div>

          {/* Preset Buttons */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'this_month', label: 'This Month' },
              { id: 'last_30_days', label: 'Last 30 Days' },
              { id: 'this_year', label: 'This Year' },
              { id: 'all_time', label: 'All Time' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => handlePreset(p.id)}
                className={`px-3 py-1 text-xs rounded-lg font-medium transition-colors ${
                  activePreset === p.id
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setActivePreset('custom');
              }}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-800"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setActivePreset('custom');
              }}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-gray-800"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Category Filter</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-gray-800"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Report Summary Cards (TC11: Correct summary displayed for selected period) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Deposits in Period
            </span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-700 mt-2">
            {formatCurrency(periodDeposits)}
          </p>
          <p className="text-xs text-gray-400 mt-1">Total income recorded</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Withdrawals in Period
            </span>
            <ArrowUpRight className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-bold text-rose-600 mt-2">
            {formatCurrency(periodWithdrawals)}
          </p>
          <p className="text-xs text-gray-400 mt-1">Total expenses recorded</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Net Period Savings
            </span>
            <TrendingUp className="w-4 h-4 text-sky-600" />
          </div>
          <p
            className={`text-2xl font-bold mt-2 ${
              netSavings >= 0 ? 'text-sky-700' : 'text-rose-600'
            }`}
          >
            {formatCurrency(netSavings)}
          </p>
          <p className="text-xs text-gray-400 mt-1">Deposits − Withdrawals</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Transactions Count
            </span>
            <FileText className="w-4 h-4 text-gray-400" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{transactionCount}</p>
          <p className="text-xs text-gray-400 mt-1">
            Avg: {formatCurrency(averageTransaction)}
          </p>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cashflow Breakdown Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
          <h3 className="text-base font-bold text-gray-900 mb-1">Period Cashflow Flow</h3>
          <p className="text-xs text-gray-400 mb-4">Comparison of inflow vs outflow</p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip formatter={(value) => [formatCurrency(value), 'Amount']} />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
          <h3 className="text-base font-bold text-gray-900 mb-1">Distribution by Category</h3>
          <p className="text-xs text-gray-400 mb-4">Spending & savings categories proportion</p>

          {categoryBreakdown.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    dataKey="total"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={(entry) => entry.category}
                  >
                    {categoryBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [formatCurrency(value), 'Total']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-sm text-gray-400">
              No transactions for the selected period.
            </div>
          )}
        </div>
      </div>

      {/* Detailed Transactions in Period Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">
            Statement of Transactions ({filteredTransactions.length})
          </h3>
          <span className="text-xs text-gray-400">
            {startDate || 'Beginning'} to {endDate || 'Present'}
          </span>
        </div>

        {filteredTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-sm">
              <thead className="bg-gray-50/70">
                <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3 px-4 text-gray-600 text-xs font-mono">{tx.date}</td>
                    <td className="py-3 px-4">
                      {tx.type === 'deposit' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                          Deposit
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700">
                          Withdrawal
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-800">{tx.category}</td>
                    <td className="py-3 px-4 text-gray-600 text-xs">{tx.description || '—'}</td>
                    <td
                      className={`py-3 px-4 text-right font-semibold ${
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
          <div className="text-center py-10 text-gray-400 text-sm">
            No transactions match the selected date period.
          </div>
        )}
      </div>
    </div>
  );
}
export default Reports;
