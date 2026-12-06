import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useSavings } from '../context/SavingsContext';
import { Target, AlertCircle } from 'lucide-react';

export function GoalModal({ isOpen, onClose, goalToEdit = null }) {
  const { addGoal, updateGoal, formatCurrency } = useSavings();

  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [status, setStatus] = useState('in_progress');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (goalToEdit) {
      setGoalName(goalToEdit.goalName || '');
      setTargetAmount(goalToEdit.targetAmount?.toString() || '');
      setCurrentAmount(goalToEdit.currentAmount?.toString() || '0');
      setTargetDate(goalToEdit.targetDate || '');
      setStatus(goalToEdit.status || 'in_progress');
    } else {
      setGoalName('');
      setTargetAmount('');
      setCurrentAmount('');
      // Default deadline: 3 months from now
      const defaultDate = new Date();
      defaultDate.setMonth(defaultDate.getMonth() + 3);
      setTargetDate(defaultDate.toISOString().split('T')[0]);
      setStatus('in_progress');
    }
    setError('');
  }, [isOpen, goalToEdit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    if (goalToEdit) {
      const result = updateGoal(goalToEdit.id, {
        goalName,
        targetAmount,
        currentAmount,
        targetDate,
        status,
      });
      setSubmitting(false);
      if (!result.success) {
        setError(result.error);
      } else {
        onClose();
      }
    } else {
      const result = addGoal({
        goalName,
        targetAmount,
        currentAmount: currentAmount || 0,
        targetDate,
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
      title={goalToEdit ? 'Edit Savings Goal' : 'Create New Savings Goal'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Goal Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Goal Name <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
              <Target className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={goalName}
              onChange={(e) => {
                setGoalName(e.target.value);
                setError('');
              }}
              placeholder="e.g. Emergency Fund, New Laptop, Vehicle"
              required
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-900"
            />
          </div>
        </div>

        {/* Target Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Target Amount (₹) <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 font-medium">₹</span>
            <input
              type="number"
              step="any"
              min="1"
              value={targetAmount}
              onChange={(e) => {
                setTargetAmount(e.target.value);
                setError('');
              }}
              placeholder="e.g. 25000"
              required
              className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-900"
            />
          </div>
        </div>

        {/* Initial / Current Amount Saved */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {goalToEdit ? 'Current Amount Saved (₹)' : 'Initial Amount Saved (₹) (Optional)'}
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 font-medium">₹</span>
            <input
              type="number"
              step="any"
              min="0"
              value={currentAmount}
              onChange={(e) => {
                setCurrentAmount(e.target.value);
                setError('');
              }}
              placeholder="0"
              className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-900"
            />
          </div>
        </div>

        {/* Target Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Target Date / Deadline</label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-gray-900"
          />
        </div>

        {/* Status (only when editing) */}
        {goalToEdit && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white text-gray-900"
            >
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        )}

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
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Saving...' : goalToEdit ? 'Save Changes' : 'Create Goal'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
