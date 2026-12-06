import React, { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useSavings } from '../context/SavingsContext';
import { AlertCircle } from 'lucide-react';

export function ContributeModal({ isOpen, onClose, goal }) {
  const { contributeToGoal, formatCurrency } = useSavings();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!goal) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      setError('Please enter a valid amount greater than zero.');
      return;
    }

    setSubmitting(true);
    const res = contributeToGoal(goal.id, num);
    setSubmitting(false);

    if (!res.success) {
      setError(res.error);
    } else {
      setAmount('');
      onClose();
    }
  };

  const remaining = Math.max(0, goal.targetAmount - (goal.currentAmount || 0));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Contribute to "${goal.goalName}"`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3 text-sm text-emerald-800 space-y-1">
          <div className="flex justify-between">
            <span>Target:</span>
            <span className="font-semibold">{formatCurrency(goal.targetAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span>Currently Saved:</span>
            <span className="font-semibold">{formatCurrency(goal.currentAmount || 0)}</span>
          </div>
          <div className="flex justify-between text-emerald-900 border-t border-emerald-200/60 pt-1">
            <span>Remaining Target:</span>
            <span className="font-bold">{formatCurrency(remaining)}</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Contribution Amount (₹) <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 font-medium">₹</span>
            <input
              type="number"
              step="any"
              min="1"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              placeholder={`e.g. ${Math.min(5000, remaining)}`}
              required
              className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-900"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-700 flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <span className="leading-snug">{error}</span>
          </div>
        )}

        <div className="flex items-center justify-end space-x-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Contribution'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
