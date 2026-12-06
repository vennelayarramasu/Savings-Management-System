import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useSavings } from '../context/SavingsContext';
import { ArrowDownLeft, ArrowUpRight, AlertCircle } from 'lucide-react';

export function TransactionModal({ isOpen, onClose, initialType = 'deposit', transactionToEdit = null }) {
  const { categories, addTransaction, updateTransaction, currentBalance, formatCurrency } = useSavings();

  const [type, setType] = useState(initialType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (transactionToEdit) {
      setType(transactionToEdit.type);
      setAmount(transactionToEdit.amount.toString());
      setCategory(transactionToEdit.category);
      setDate(transactionToEdit.date);
      setDescription(transactionToEdit.description || '');
    } else {
      setType(initialType);
      setAmount('');
      setDate(new Date().toISOString().split('T')[0]);
      setDescription('');
      // Set default category
      const available = categories.filter((c) => c.type === initialType || c.type === 'both');
      setCategory(available[0]?.name || '');
    }
    setError('');
  }, [isOpen, initialType, transactionToEdit, categories]);

  // When type changes in create mode, reset default category
  const handleTypeChange = (newType) => {
    setType(newType);
    setError('');
    const available = categories.filter((c) => c.type === newType || c.type === 'both');
    setCategory(available[0]?.name || '');
  };

  const filteredCategories = categories.filter((c) => c.type === type || c.type === 'both');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    if (transactionToEdit) {
      const result = updateTransaction(transactionToEdit.id, {
        type,
        amount,
        category,
        date,
        description,
      });

      setSubmitting(false);
      if (!result.success) {
        setError(result.error);
      } else {
        onClose();
      }
    } else {
      const result = addTransaction({
        type,
        amount,
        category,
        date,
        description,
      });

      setSubmitting(false);
      if (!result.success) {
        setError(result.error);
      } else {
        onClose();
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={transactionToEdit ? 'Edit Transaction' : type === 'deposit' ? 'Add Deposit' : 'Add Withdrawal'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type toggle (only when creating new) */}
        {!transactionToEdit && (
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-lg">
            <button
              type="button"
              onClick={() => handleTypeChange('deposit')}
              className={`flex items-center justify-center py-2 px-3 rounded-md text-sm font-medium transition-all ${
                type === 'deposit'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4 mr-1.5" />
              Deposit
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('withdrawal')}
              className={`flex items-center justify-center py-2 px-3 rounded-md text-sm font-medium transition-all ${
                type === 'withdrawal'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <ArrowUpRight className="w-4 h-4 mr-1.5" />
              Withdrawal
            </button>
          </div>
        )}

        {/* Current Balance Notice for Withdrawals */}
        {type === 'withdrawal' && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Available Balance:</span> {formatCurrency(currentBalance)}.
              <p className="text-amber-700 mt-0.5">Withdrawals exceeding this balance will be rejected (TC07).</p>
            </div>
          </div>
        )}

        {/* Amount Field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount (₹) <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 font-medium">₹</span>
            <input
              type="number"
              step="any"
              min="0.01"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              placeholder="e.g. 5000"
              required
              className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-gray-900"
            />
          </div>
        </div>

        {/* Category Field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category <span className="text-rose-500">*</span>
          </label>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setError('');
            }}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all bg-white text-gray-900"
          >
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Date Field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setError('');
            }}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-gray-900"
          />
        </div>

        {/* Description Field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description / Notes</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Monthly salary or grocery supplies"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-gray-900"
          />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-700 flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <span className="leading-snug">{error}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            className={type === 'deposit' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}
            disabled={submitting}
          >
            {submitting ? 'Saving...' : transactionToEdit ? 'Update Transaction' : type === 'deposit' ? 'Record Deposit' : 'Record Withdrawal'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
