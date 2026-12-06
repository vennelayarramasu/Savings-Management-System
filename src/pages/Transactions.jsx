import React, { useState, useMemo } from 'react';
import { useSavings } from '../context/SavingsContext';
import { Button } from '../components/Button';
import { TransactionModal } from '../components/TransactionModal';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Minus,
  Search,
  Filter,
  Trash2,
  Edit2,
  Download,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export function Transactions() {
  const {
    transactions,
    categories,
    deleteTransaction,
    currentBalance,
    totalDeposits,
    totalWithdrawals,
    formatCurrency,
  } = useSavings();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('deposit');
  const [editingTransaction, setEditingTransaction] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Status/Alert message
  const [actionNotice, setActionNotice] = useState(null);

  const handleOpenAdd = (type) => {
    setEditingTransaction(null);
    setModalType(type);
    setModalOpen(true);
  };

  const handleOpenEdit = (tx) => {
    setEditingTransaction(tx);
    setModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction? Balance will be recalculated automatically (TC13).')) {
      const res = deleteTransaction(id);
      if (!res.success) {
        setActionNotice({ type: 'error', message: res.error });
      } else {
        setActionNotice({ type: 'success', message: 'Transaction deleted successfully. Balance recalculated.' });
      }
      setTimeout(() => setActionNotice(null), 4000);
    }
  };

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // Type filter
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      // Category filter
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      // Search term
      if (searchTerm) {
        const query = searchTerm.toLowerCase();
        const descMatch = (tx.description || '').toLowerCase().includes(query);
        const catMatch = (tx.category || '').toLowerCase().includes(query);
        const amountMatch = tx.amount.toString().includes(query);
        if (!descMatch && !catMatch && !amountMatch) return false;
      }
      // Date range
      if (startDate && tx.date < startDate) return false;
      if (endDate && tx.date > endDate) return false;

      return true;
    });
  }, [transactions, typeFilter, categoryFilter, searchTerm, startDate, endDate]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ['ID', 'Date', 'Type', 'Category', 'Description', 'Amount'];
    const rows = filteredTransactions.map((tx) => [
      tx.id,
      tx.date,
      tx.type,
      `"${tx.category}"`,
      `"${(tx.description || '').replace(/"/g, '""')}"`,
      tx.amount,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `savings_transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transaction History</h1>
          <p className="text-sm text-gray-500 mt-1">
            Record, filter, and track all your savings deposits and withdrawals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={() => handleOpenAdd('deposit')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Deposit
          </Button>
          <Button
            onClick={() => handleOpenAdd('withdrawal')}
            className="bg-rose-600 hover:bg-rose-700 text-white flex items-center shadow-xs"
          >
            <Minus className="w-4 h-4 mr-1.5" />
            Add Withdrawal
          </Button>
          <Button
            onClick={handleExportCSV}
            variant="secondary"
            className="flex items-center text-gray-700"
            disabled={filteredTransactions.length === 0}
          >
            <Download className="w-4 h-4 mr-1.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionNotice && (
        <div
          className={`p-4 rounded-xl border flex items-center space-x-3 transition-all ${
            actionNotice.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {actionNotice.type === 'error' ? (
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
          ) : (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          )}
          <span className="text-sm font-medium">{actionNotice.message}</span>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Available Balance
          </span>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {formatCurrency(currentBalance)}
          </p>
          <p className="text-xs text-gray-500 mt-1 font-mono">
            {formatCurrency(totalDeposits)} − {formatCurrency(totalWithdrawals)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Total Deposits ({transactions.filter((t) => t.type === 'deposit').length})
          </span>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {formatCurrency(totalDeposits)}
          </p>
          <p className="text-xs text-emerald-600 mt-1 font-medium">Valid saved deposits</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Total Withdrawals ({transactions.filter((t) => t.type === 'withdrawal').length})
          </span>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {formatCurrency(totalWithdrawals)}
          </p>
          <p className="text-xs text-rose-500 mt-1 font-medium">Recorded withdrawals</p>
        </div>
      </div>

      {/* Filters Bar (SRS 1.3: Filter transactions by date or category) */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
            <Filter className="w-4 h-4 text-emerald-600" />
            <span>Filter Transactions</span>
          </div>
          {(searchTerm || typeFilter !== 'all' || categoryFilter !== 'all' || startDate || endDate) && (
            <button
              onClick={resetFilters}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-medium hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search description/amount..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-800"
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white text-gray-800"
            >
              <option value="all">All Types</option>
              <option value="deposit">Deposits Only</option>
              <option value="withdrawal">Withdrawals Only</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white text-gray-800"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div className="relative">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-800"
              title="Start Date"
            />
          </div>

          {/* End Date */}
          <div className="relative">
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-800"
              title="End Date"
            />
          </div>
        </div>
      </div>

      {/* Transactions Table (TC08, TC13) */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-800">
            Records ({filteredTransactions.length})
          </span>
          <span className="text-xs text-gray-400">
            SRS Test Cases: TC04 (Deposit), TC05 (Withdrawal), TC08 (History), TC13 (Edit/Delete)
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
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4 text-gray-600 text-xs font-mono whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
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
                    <td className="py-3 px-4 font-medium text-gray-800 whitespace-nowrap">
                      {tx.category}
                    </td>
                    <td className="py-3 px-4 text-gray-600 text-xs max-w-xs truncate">
                      {tx.description || '—'}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-semibold whitespace-nowrap ${
                        tx.type === 'deposit' ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {tx.type === 'deposit' ? '+' : '-'} {formatCurrency(tx.amount)}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => handleOpenEdit(tx)}
                          title="Edit Transaction (TC13)"
                          className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(tx.id)}
                          title="Delete Transaction (TC13)"
                          className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p className="text-base font-medium">No matching transactions found.</p>
            <p className="text-xs text-gray-400 mt-1">
              Try adjusting your search criteria or add a new transaction above.
            </p>
          </div>
        )}
      </div>

      {/* Transaction Modal */}
      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialType={modalType}
        transactionToEdit={editingTransaction}
      />
    </div>
  );
}
export default Transactions;
