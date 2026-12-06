import React, { useState } from 'react';
import { useSavings } from '../context/SavingsContext';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { GoalModal } from '../components/GoalModal';
import { ContributeModal } from '../components/ContributeModal';
import {
  Target,
  Plus,
  Calendar,
  CheckCircle2,
  Clock,
  Trash2,
  Edit2,
  TrendingUp,
  Percent,
  Sparkles,
} from 'lucide-react';

export function SavingsGoals() {
  const { goals, deleteGoal, formatCurrency, currentBalance } = useSavings();

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [contributeModalOpen, setContributeModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);

  const handleOpenCreate = () => {
    setEditingGoal(null);
    setGoalModalOpen(true);
  };

  const handleOpenEdit = (goal) => {
    setEditingGoal(goal);
    setGoalModalOpen(true);
  };

  const handleOpenContribute = (goal) => {
    setSelectedGoal(goal);
    setContributeModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this savings goal?')) {
      deleteGoal(id);
    }
  };

  // Calculate overall goals metrics
  const totalTarget = goals.reduce((acc, g) => acc + (g.targetAmount || 0), 0);
  const totalSavedAcrossGoals = goals.reduce((acc, g) => acc + (g.currentAmount || 0), 0);
  const overallProgress = totalTarget > 0 ? Math.min(100, Math.round((totalSavedAcrossGoals / totalTarget) * 100)) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Savings Goals</h1>
          <p className="text-sm text-gray-500 mt-1">
            Define target milestones, allocate funds, and track your progress to financial freedom.
          </p>
        </div>

        <Button
          onClick={handleOpenCreate}
          className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center shadow-xs"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Create New Goal
        </Button>
      </div>

      {/* Aggregate Goal Progress Banner */}
      <div className="bg-linear-to-r from-emerald-800 to-teal-900 text-white rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-lg">
          <div className="flex items-center space-x-2">
            <Badge className="bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
              SRS Goals Portfolio
            </Badge>
            <span className="text-xs text-emerald-200 font-medium">
              {goals.length} {goals.length === 1 ? 'Goal' : 'Goals'} active
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold">
            Total Allocated: {formatCurrency(totalSavedAcrossGoals)} of {formatCurrency(totalTarget)}
          </h2>
          <p className="text-xs text-emerald-200/80">
            SRS Formula: Progress (%) = (Amount Saved ÷ Target Amount) × 100
          </p>
        </div>

        <div className="w-full md:w-64 bg-white/10 rounded-xl p-4 backdrop-blur-xs flex flex-col justify-center">
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-xs text-emerald-100 font-medium">Overall Progress</span>
            <span className="text-lg font-bold text-white">{overallProgress}%</span>
          </div>
          <div className="w-full bg-black/20 rounded-full h-3 overflow-hidden">
            <div
              className="bg-emerald-400 h-3 rounded-full transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
          <span className="text-[11px] text-emerald-200/70 mt-2 text-right">
            Remaining: {formatCurrency(Math.max(0, totalTarget - totalSavedAcrossGoals))}
          </span>
        </div>
      </div>

      {/* Goals Grid (TC09, TC10) */}
      {goals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => {
            const saved = goal.currentAmount || 0;
            const target = goal.targetAmount || 1;
            // TC10: Calculate goal progress
            const progress = Math.min(100, Math.round((saved / target) * 100));
            // TC10: Remaining target amount
            const remaining = Math.max(0, target - saved);
            const isCompleted = goal.status === 'completed' || saved >= target;

            return (
              <div
                key={goal.id}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden"
              >
                {/* Top badges & title */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                        isCompleted
                          ? 'bg-emerald-100 text-emerald-800'
                          : goal.status === 'cancelled'
                          ? 'bg-gray-100 text-gray-700'
                          : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                      }`}
                    >
                      {isCompleted ? 'Completed' : goal.status.replace('_', ' ')}
                    </span>

                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleOpenEdit(goal)}
                        title="Edit Goal"
                        className="p-1 text-gray-400 hover:text-emerald-600 hover:bg-gray-50 rounded-md transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(goal.id)}
                        title="Delete Goal"
                        className="p-1 text-gray-400 hover:text-rose-600 hover:bg-gray-50 rounded-md transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 flex items-center">
                    <Target className="w-4 h-4 mr-2 text-emerald-600 shrink-0" />
                    {goal.goalName}
                  </h3>

                  {/* Financial Breakdown Table matching SRS */}
                  <div className="mt-4 space-y-2 bg-gray-50/70 p-3 rounded-xl text-xs">
                    <div className="flex justify-between items-center text-gray-600">
                      <span>Target Amount:</span>
                      <span className="font-semibold text-gray-900">{formatCurrency(target)}</span>
                    </div>
                    <div className="flex justify-between items-center text-gray-600">
                      <span>Amount Saved:</span>
                      <span className="font-semibold text-emerald-700">{formatCurrency(saved)}</span>
                    </div>
                    <div className="flex justify-between items-center text-gray-600 border-t border-gray-200/60 pt-1.5">
                      <span>Remaining Amount:</span>
                      <span className="font-bold text-rose-600">{formatCurrency(remaining)}</span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-4">
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="text-gray-500 font-medium">Goal Progress</span>
                      <span className="font-bold text-emerald-700">{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                      <div
                        className={`h-3 rounded-full transition-all duration-500 ${
                          isCompleted ? 'bg-emerald-500' : 'bg-emerald-600'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Target date */}
                  {goal.targetDate && (
                    <div className="flex items-center text-xs text-gray-400 mt-3">
                      <Calendar className="w-3.5 h-3.5 mr-1" />
                      Target Date: {goal.targetDate}
                    </div>
                  )}
                </div>

                {/* Bottom Action */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <Button
                    onClick={() => handleOpenContribute(goal)}
                    variant="secondary"
                    className="w-full flex items-center justify-center text-xs py-2 hover:bg-emerald-50 hover:text-emerald-700 border-emerald-200"
                    disabled={isCompleted}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-600" />
                        Target Reached!
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-1" />
                        Add Funds to Goal
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-xs">
          <Target className="w-16 h-16 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-gray-800">No Savings Goals Defined</h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto mt-1 mb-6">
            Setting clear targets helps you save faster and track your financial milestones effortlessly.
          </p>
          <Button onClick={handleOpenCreate} variant="primary">
            <Plus className="w-4 h-4 mr-1.5" />
            Create Your First Goal (TC09)
          </Button>
        </div>
      )}

      {/* Modals */}
      <GoalModal
        isOpen={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        goalToEdit={editingGoal}
      />
      {selectedGoal && (
        <ContributeModal
          isOpen={contributeModalOpen}
          onClose={() => {
            setContributeModalOpen(false);
            setSelectedGoal(null);
          }}
          goal={selectedGoal}
        />
      )}
    </div>
  );
}
export default SavingsGoals;
