import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useAuth } from './AuthContext';

const SavingsContext = createContext();

const INITIAL_TRANSACTIONS = [
  {
    id: 'txn-001',
    userId: 'user-abc-001',
    type: 'deposit',
    amount: 15000,
    category: 'Salary',
    date: '2026-11-01',
    description: 'Monthly Salary Deposit',
    createdAt: '2026-11-01T10:00:00Z',
  },
  {
    id: 'txn-002',
    userId: 'user-abc-001',
    type: 'deposit',
    amount: 5000,
    category: 'Bonus',
    date: '2026-11-05',
    description: 'Quarterly Performance Bonus',
    createdAt: '2026-11-05T11:00:00Z',
  },
  {
    id: 'txn-003',
    userId: 'user-abc-001',
    type: 'withdrawal',
    amount: 3000,
    category: 'Housing & Rent',
    date: '2026-11-08',
    description: 'Apartment Maintenance & Rent',
    createdAt: '2026-11-08T14:30:00Z',
  },
  {
    id: 'txn-004',
    userId: 'user-abc-001',
    type: 'withdrawal',
    amount: 2000,
    category: 'Food & Dining',
    date: '2026-11-12',
    description: 'Monthly Grocery Provision',
    createdAt: '2026-11-12T16:45:00Z',
  },
];

const INITIAL_GOALS = [
  {
    id: 'goal-001',
    userId: 'user-abc-001',
    goalName: 'Emergency Reserve & Goal',
    targetAmount: 25000,
    currentAmount: 15000,
    targetDate: '2026-12-31',
    status: 'in_progress',
    createdAt: '2026-11-01T09:30:00Z',
  },
];

const INITIAL_CATEGORIES = [
  { id: 'cat-1', name: 'Salary', type: 'deposit' },
  { id: 'cat-2', name: 'Business', type: 'deposit' },
  { id: 'cat-3', name: 'Investment', type: 'deposit' },
  { id: 'cat-4', name: 'Bonus', type: 'deposit' },
  { id: 'cat-5', name: 'Gift', type: 'deposit' },
  { id: 'cat-6', name: 'Freelance', type: 'deposit' },
  { id: 'cat-7', name: 'Other Deposit', type: 'deposit' },
  { id: 'cat-8', name: 'Housing & Rent', type: 'withdrawal' },
  { id: 'cat-9', name: 'Food & Dining', type: 'withdrawal' },
  { id: 'cat-10', name: 'Utilities & Bills', type: 'withdrawal' },
  { id: 'cat-11', name: 'Shopping', type: 'withdrawal' },
  { id: 'cat-12', name: 'Entertainment', type: 'withdrawal' },
  { id: 'cat-13', name: 'Health & Medical', type: 'withdrawal' },
  { id: 'cat-14', name: 'Transportation', type: 'withdrawal' },
  { id: 'cat-15', name: 'Education', type: 'withdrawal' },
  { id: 'cat-16', name: 'Other Withdrawal', type: 'withdrawal' },
];

export function SavingsProvider({ children }) {
  const { user } = useAuth();

  // All transactions across system
  const [allTransactions, setAllTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('sms_transactions');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading transactions', e);
    }
    return INITIAL_TRANSACTIONS;
  });

  // All goals across system
  const [allGoals, setAllGoals] = useState(() => {
    try {
      const saved = localStorage.getItem('sms_goals');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading goals', e);
    }
    return INITIAL_GOALS;
  });

  // Categories
  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('sms_categories');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading categories', e);
    }
    return INITIAL_CATEGORIES;
  });

  // System Audit Logs
  const [auditLogs, setAuditLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('sms_audit_logs');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading audit logs', e);
    }
    return [
      {
        id: 'log-001',
        timestamp: '2026-11-01T09:00:00Z',
        action: 'System Initialized',
        actor: 'system',
        details: 'Default SRS demo data seeded.',
      },
    ];
  });

  // Save to localStorage on state changes
  useEffect(() => {
    try {
      localStorage.setItem('sms_transactions', JSON.stringify(allTransactions));
    } catch (e) {
      console.warn(e);
    }
  }, [allTransactions]);

  useEffect(() => {
    try {
      localStorage.setItem('sms_goals', JSON.stringify(allGoals));
    } catch (e) {
      console.warn(e);
    }
  }, [allGoals]);

  useEffect(() => {
    try {
      localStorage.setItem('sms_categories', JSON.stringify(categories));
    } catch (e) {
      console.warn(e);
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem('sms_audit_logs', JSON.stringify(auditLogs));
    } catch (e) {
      console.warn(e);
    }
  }, [auditLogs]);

  // Helper log function
  const logActivity = (action, details) => {
    const entry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action,
      actor: user?.email || 'Guest',
      details,
    };
    setAuditLogs((prev) => [entry, ...prev.slice(0, 99)]);
  };

  // User-specific transactions
  const userTransactions = useMemo(() => {
    if (!user) return [];
    return allTransactions.filter(
      (t) => t.userId === user.id || (user.email === 'user@savings.com' && t.userId === 'user-abc-001')
    );
  }, [allTransactions, user]);

  // Balance calculations (SRS 4.3):
  // Current Savings Balance = Total Deposits − Total Withdrawals
  const { totalDeposits, totalWithdrawals, currentBalance } = useMemo(() => {
    let deposits = 0;
    let withdrawals = 0;

    userTransactions.forEach((t) => {
      const val = Number(t.amount) || 0;
      if (t.type === 'deposit') {
        deposits += val;
      } else if (t.type === 'withdrawal') {
        withdrawals += val;
      }
    });

    return {
      totalDeposits: deposits,
      totalWithdrawals: withdrawals,
      currentBalance: deposits - withdrawals,
    };
  }, [userTransactions]);

  // User-specific goals
  const userGoals = useMemo(() => {
    if (!user) return [];
    return allGoals.filter(
      (g) => g.userId === user.id || (user.email === 'user@savings.com' && g.userId === 'user-abc-001')
    );
  }, [allGoals, user]);

  // Primary active goal for dashboard highlight
  const primaryGoal = useMemo(() => {
    return userGoals.find((g) => g.status === 'in_progress') || userGoals[0] || null;
  }, [userGoals]);

  // Goal Progress Calculation (SRS 4.3):
  // Goal Progress (%) = (Amount Saved ÷ Target Amount) × 100
  // Remaining Amount = Target Amount - Amount Saved
  const { goalProgress, remainingGoalAmount } = useMemo(() => {
    if (!primaryGoal || primaryGoal.targetAmount <= 0) {
      return { goalProgress: 0, remainingGoalAmount: 0 };
    }
    const saved = primaryGoal.currentAmount || 0;
    const target = primaryGoal.targetAmount;
    const progress = Math.min(100, Math.round((saved / target) * 100));
    const remaining = Math.max(0, target - saved);
    return {
      goalProgress: progress,
      remainingGoalAmount: remaining,
    };
  }, [primaryGoal]);

  // Helper format currency
  const formatCurrency = (val) => {
    const num = Number(val) || 0;
    return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  };

  // Add Transaction with SRS Validations (TC04, TC05, TC06, TC07)
  const addTransaction = ({ type, amount, category, date, description }) => {
    const numAmount = parseFloat(amount);

    // TC06: Enter zero, negative, or invalid amount -> Validation message displayed; transaction not saved.
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      return {
        success: false,
        error: 'Validation Error: Transaction amount must be greater than zero (₹0.00).',
      };
    }

    if (!category || !category.trim()) {
      return {
        success: false,
        error: 'Validation Error: Please select or enter a category.',
      };
    }

    const txDate = date || new Date().toISOString().split('T')[0];

    // TC07: Attempt withdrawal greater than available balance -> Transaction rejected with suitable message.
    if (type === 'withdrawal') {
      if (numAmount > currentBalance) {
        return {
          success: false,
          error: `Transaction rejected: Withdrawal amount (${formatCurrency(numAmount)}) exceeds available savings balance of (${formatCurrency(currentBalance)}).`,
        };
      }
    }

    const currentUserId = user?.id || (user?.email === 'user@savings.com' ? 'user-abc-001' : 'user-anon');

    const newTx = {
      id: `txn-${Date.now()}`,
      userId: currentUserId,
      type: type === 'withdrawal' ? 'withdrawal' : 'deposit',
      amount: numAmount,
      category: category.trim(),
      date: txDate,
      description: (description || '').trim() || (type === 'deposit' ? 'Deposit' : 'Withdrawal'),
      createdAt: new Date().toISOString(),
    };

    setAllTransactions((prev) => [newTx, ...prev]);
    logActivity(
      type === 'deposit' ? 'Deposit Recorded' : 'Withdrawal Recorded',
      `${formatCurrency(numAmount)} in ${newTx.category} on ${txDate}`
    );

    return { success: true, transaction: newTx };
  };

  // Edit Transaction (TC13: Record updated and balance recalculated)
  const updateTransaction = (id, updates) => {
    const targetTx = allTransactions.find((t) => t.id === id);
    if (!targetTx) {
      return { success: false, error: 'Transaction not found.' };
    }

    const newType = updates.type || targetTx.type;
    const newAmount = updates.amount !== undefined ? parseFloat(updates.amount) : targetTx.amount;

    // TC06 validation
    if (isNaN(newAmount) || newAmount <= 0) {
      return { success: false, error: 'Validation Error: Amount must be greater than zero (₹0.00).' };
    }

    // Check balance validity when recalculating
    // Calculate what the balance would be without targetTx
    const balanceWithoutTarget =
      currentBalance + (targetTx.type === 'withdrawal' ? targetTx.amount : -targetTx.amount);

    const projectedBalance =
      newType === 'deposit'
        ? balanceWithoutTarget + newAmount
        : balanceWithoutTarget - newAmount;

    if (projectedBalance < 0) {
      return {
        success: false,
        error: `Transaction update rejected: Resulting balance would be negative (${formatCurrency(projectedBalance)}).`,
      };
    }

    setAllTransactions((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              ...updates,
              amount: newAmount,
              type: newType,
            }
          : t
      )
    );

    logActivity('Transaction Updated', `Transaction ${id} updated to ${formatCurrency(newAmount)}`);
    return { success: true };
  };

  // Delete Transaction (TC13: Record removed and balance recalculated)
  const deleteTransaction = (id) => {
    const targetTx = allTransactions.find((t) => t.id === id);
    if (!targetTx) {
      return { success: false, error: 'Transaction not found.' };
    }

    // If deleting a deposit, ensure total balance doesn't become negative
    if (targetTx.type === 'deposit') {
      const balanceAfterRemoval = currentBalance - targetTx.amount;
      if (balanceAfterRemoval < 0) {
        return {
          success: false,
          error: `Cannot delete deposit: Remaining balance would fall below zero (${formatCurrency(balanceAfterRemoval)}).`,
        };
      }
    }

    setAllTransactions((prev) => prev.filter((t) => t.id !== id));
    logActivity('Transaction Deleted', `${targetTx.type.toUpperCase()} of ${formatCurrency(targetTx.amount)} removed.`);
    return { success: true };
  };

  // Create Savings Goal (TC09)
  const addGoal = ({ goalName, targetAmount, currentAmount = 0, targetDate }) => {
    const target = parseFloat(targetAmount);
    const initialSaved = parseFloat(currentAmount) || 0;

    if (!goalName || !goalName.trim()) {
      return { success: false, error: 'Please provide a name for the savings goal.' };
    }
    if (isNaN(target) || target <= 0) {
      return { success: false, error: 'Target amount must be greater than zero.' };
    }

    const currentUserId = user?.id || (user?.email === 'user@savings.com' ? 'user-abc-001' : 'user-anon');

    const newGoal = {
      id: `goal-${Date.now()}`,
      userId: currentUserId,
      goalName: goalName.trim(),
      targetAmount: target,
      currentAmount: Math.max(0, initialSaved),
      targetDate: targetDate || '',
      status: 'in_progress',
      createdAt: new Date().toISOString(),
    };

    setAllGoals((prev) => [newGoal, ...prev]);
    logActivity('Goal Created', `New goal "${newGoal.goalName}" with target ${formatCurrency(target)}`);
    return { success: true, goal: newGoal };
  };

  // Update Savings Goal (TC10)
  const updateGoal = (id, updates) => {
    setAllGoals((prev) =>
      prev.map((g) => {
        if (g.id === id) {
          const updated = { ...g, ...updates };
          if (updates.targetAmount !== undefined) {
            updated.targetAmount = parseFloat(updates.targetAmount) || g.targetAmount;
          }
          if (updates.currentAmount !== undefined) {
            updated.currentAmount = parseFloat(updates.currentAmount) || 0;
          }
          if (updated.currentAmount >= updated.targetAmount && updated.status === 'in_progress') {
            updated.status = 'completed';
          }
          return updated;
        }
        return g;
      })
    );
    logActivity('Goal Updated', `Goal ${id} details updated.`);
    return { success: true };
  };

  // Add Funds directly to a goal
  const contributeToGoal = (id, amount) => {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      return { success: false, error: 'Amount must be greater than zero.' };
    }

    let updatedGoal = null;
    setAllGoals((prev) =>
      prev.map((g) => {
        if (g.id === id) {
          const nextSaved = (g.currentAmount || 0) + num;
          const status = nextSaved >= g.targetAmount ? 'completed' : g.status;
          updatedGoal = { ...g, currentAmount: nextSaved, status };
          return updatedGoal;
        }
        return g;
      })
    );

    logActivity('Goal Contribution', `Added ${formatCurrency(num)} towards goal.`);
    return { success: true, goal: updatedGoal };
  };

  // Delete Goal
  const deleteGoal = (id) => {
    setAllGoals((prev) => prev.filter((g) => g.id !== id));
    logActivity('Goal Deleted', `Goal ${id} removed.`);
    return { success: true };
  };

  // Category Management (SRS 4.4, Administrator Module)
  const addCategory = ({ name, type }) => {
    if (!name || !name.trim()) return { success: false, error: 'Category name is required.' };
    const exists = categories.some((c) => c.name.toLowerCase() === name.trim().toLowerCase());
    if (exists) return { success: false, error: 'Category already exists.' };

    const newCat = {
      id: `cat-${Date.now()}`,
      name: name.trim(),
      type: type || 'withdrawal',
    };
    setCategories((prev) => [...prev, newCat]);
    logActivity('Category Added', `Category "${newCat.name}" (${newCat.type}) created.`);
    return { success: true, category: newCat };
  };

  const updateCategory = (id, updates) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    logActivity('Category Updated', `Category ${id} updated.`);
    return { success: true };
  };

  const deleteCategory = (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    logActivity('Category Deleted', `Category ${id} removed.`);
    return { success: true };
  };

  // Filtered Report Generation (TC11)
  const getReport = (startDate, endDate, categoryFilter) => {
    let filtered = [...userTransactions];

    if (startDate) {
      filtered = filtered.filter((t) => t.date >= startDate);
    }
    if (endDate) {
      filtered = filtered.filter((t) => t.date <= endDate);
    }
    if (categoryFilter && categoryFilter !== 'all') {
      filtered = filtered.filter((t) => t.category === categoryFilter);
    }

    let periodDeposits = 0;
    let periodWithdrawals = 0;
    const categoryBreakdown = {};

    filtered.forEach((t) => {
      const val = Number(t.amount) || 0;
      if (t.type === 'deposit') {
        periodDeposits += val;
      } else {
        periodWithdrawals += val;
      }

      if (!categoryBreakdown[t.category]) {
        categoryBreakdown[t.category] = { category: t.category, total: 0, type: t.type, count: 0 };
      }
      categoryBreakdown[t.category].total += val;
      categoryBreakdown[t.category].count += 1;
    });

    const netSavings = periodDeposits - periodWithdrawals;
    const transactionCount = filtered.length;
    const averageTransaction = transactionCount > 0 ? (periodDeposits + periodWithdrawals) / transactionCount : 0;

    return {
      filteredTransactions: filtered,
      periodDeposits,
      periodWithdrawals,
      netSavings,
      transactionCount,
      averageTransaction,
      categoryBreakdown: Object.values(categoryBreakdown),
    };
  };

  // System-level stats for Administrator
  const systemStats = useMemo(() => {
    let sysDeposits = 0;
    let sysWithdrawals = 0;
    allTransactions.forEach((t) => {
      const val = Number(t.amount) || 0;
      if (t.type === 'deposit') sysDeposits += val;
      else sysWithdrawals += val;
    });

    return {
      totalSystemTransactions: allTransactions.length,
      totalSystemDeposits: sysDeposits,
      totalSystemWithdrawals: sysWithdrawals,
      systemNetReserves: sysDeposits - sysWithdrawals,
      totalSystemGoals: allGoals.length,
    };
  }, [allTransactions, allGoals]);

  return (
    <SavingsContext.Provider
      value={{
        transactions: userTransactions,
        allTransactions,
        totalDeposits,
        totalWithdrawals,
        currentBalance,
        goals: userGoals,
        primaryGoal,
        goalProgress,
        remainingGoalAmount,
        categories,
        auditLogs,
        systemStats,
        currency: '₹',
        formatCurrency,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addGoal,
        updateGoal,
        contributeToGoal,
        deleteGoal,
        addCategory,
        updateCategory,
        deleteCategory,
        getReport,
      }}
    >
      {children}
    </SavingsContext.Provider>
  );
}

export function useSavings() {
  return useContext(SavingsContext);
}
