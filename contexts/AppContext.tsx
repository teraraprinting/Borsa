import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Account, Transaction, Budget, Goal, Settings, DashboardWidget, PlannedPayment } from '../types';

interface AppContextType {
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  plannedPayments: PlannedPayment[];
  settings: Settings;
  widgets: DashboardWidget[];
  streaks: Streak;
  badges: Badge[];
  addAccount: (account: Account) => void;
  updateAccount: (id: string, updates: Partial<Account>) => void;
  addTransaction: (transaction: Transaction) => void;
  deleteTransaction: (id: string) => void;
  addBudget: (budget: Budget) => void;
  deleteBudget: (id: string) => void;
  addGoal: (goal: Goal) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  addPlannedPayment: (payment: PlannedPayment) => void;
  updatePlannedPayment: (id: string, updates: Partial<PlannedPayment>) => void;
  deletePlannedPayment: (id: string) => void;
  updateSettings: (updates: Partial<Settings>) => void;
  toggleWidget: (id: string) => void;
}

const defaultSettings: Settings = {
  calendar: 'EC',
  currency: 'ETB',
  darkMode: false,
  language: 'en',
  showEthiopianHolidays: true,
  privacyMode: false
};

const defaultWidgets: DashboardWidget[] = [
  { id: 'accounts', type: 'accounts', visible: true, order: 0 },
  { id: 'budgets', type: 'budgets', visible: true, order: 1 },
  { id: 'recent_transactions', type: 'recent_transactions', visible: true, order: 2 },
  { id: 'chart', type: 'chart', visible: true, order: 3 },
  { id: 'goals', type: 'goals', visible: true, order: 4 },
  { id: 'planned_payments', type: 'planned_payments', visible: true, order: 5 },
];

const defaultStreaks: Streak = {
  currentStreak: 0,
  lastLoggingDate: '',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children?: ReactNode }) => {
  // Load initial state from local storage or defaults
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('borsa_accounts');
    return saved ? JSON.parse(saved) : [];
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('borsa_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('borsa_budgets');
    return saved ? JSON.parse(saved) : [];
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('borsa_goals');
    return saved ? JSON.parse(saved) : [];
  });

  const [plannedPayments, setPlannedPayments] = useState<PlannedPayment[]>(() => {
    const saved = localStorage.getItem('borsa_planned_payments');
    return saved ? JSON.parse(saved) : [];
  });

  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('borsa_settings');
    const parsed = saved ? JSON.parse(saved) : defaultSettings;
    return { ...defaultSettings, ...parsed }; // Merge to ensure new fields exist
  });

  const [widgets, setWidgets] = useState<DashboardWidget[]>(() => {
    const saved = localStorage.getItem('borsa_widgets');
    return saved ? JSON.parse(saved) : defaultWidgets;
  });

  const [streaks, setStreaks] = useState<Streak>(() => {
    const saved = localStorage.getItem('borsa_streaks');
    return saved ? JSON.parse(saved) : defaultStreaks;
  });

  const [badges, setBadges] = useState<Badge[]>(() => {
    const saved = localStorage.getItem('borsa_badges');
    return saved ? JSON.parse(saved) : [];
  });

  // Persistence Effects
  useEffect(() => localStorage.setItem('borsa_accounts', JSON.stringify(accounts)), [accounts]);
  useEffect(() => localStorage.setItem('borsa_transactions', JSON.stringify(transactions)), [transactions]);
  useEffect(() => localStorage.setItem('borsa_budgets', JSON.stringify(budgets)), [budgets]);
  useEffect(() => localStorage.setItem('borsa_goals', JSON.stringify(goals)), [goals]);
  useEffect(() => localStorage.setItem('borsa_planned_payments', JSON.stringify(plannedPayments)), [plannedPayments]);
  useEffect(() => localStorage.setItem('borsa_settings', JSON.stringify(settings)), [settings]);
  useEffect(() => localStorage.setItem('borsa_widgets', JSON.stringify(widgets)), [widgets]);
  useEffect(() => localStorage.setItem('borsa_streaks', JSON.stringify(streaks)), [streaks]);
  useEffect(() => localStorage.setItem('borsa_badges', JSON.stringify(badges)), [badges]);

  // ... (Dark Mode Effect remains same) ...
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  const addAccount = (account: Account) => {
    setAccounts(prev => [...prev, account]);
  };

  const updateAccount = (id: string, updates: Partial<Account>) => {
    setAccounts(prev => prev.map(acc => acc.id === id ? { ...acc, ...updates } : acc));
  };

  const addTransaction = (transaction: Transaction) => {
    setTransactions(prev => [transaction, ...prev]);

    // Update streak logic
    const today = new Date().toISOString().split('T')[0];
    const lastDate = streaks.lastLoggingDate.split('T')[0];

    if (lastDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (lastDate === yesterdayStr) {
        setStreaks(prev => ({ currentStreak: prev.currentStreak + 1, lastLoggingDate: transaction.date }));
      } else {
        setStreaks({ currentStreak: 1, lastLoggingDate: transaction.date });
      }
    }

    // Update account balance
    const account = accounts.find(a => a.id === transaction.accountId);
    if (account) {
      let newBalance = account.balance;
      if (transaction.type === 'income') newBalance += transaction.amount;
      if (transaction.type === 'expense') newBalance -= transaction.amount;

      updateAccount(account.id, { balance: newBalance });
    }
  };

  const deleteTransaction = (id: string) => {
    const tx = transactions.find(t => t.id === id);
    if (!tx) return;

    setTransactions(prev => prev.filter(t => t.id !== id));

    // Revert balance
    const account = accounts.find(a => a.id === tx.accountId);
    if (account) {
      let newBalance = account.balance;
      if (tx.type === 'income') newBalance -= tx.amount;
      if (tx.type === 'expense') newBalance += tx.amount;
      updateAccount(account.id, { balance: newBalance });
    }
  };

  const addBudget = (budget: Budget) => {
    setBudgets(prev => [...prev, budget]);
  };

  const deleteBudget = (id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  const addGoal = (goal: Goal) => {
    setGoals(prev => [...prev, goal]);
  };

  const updateGoal = (id: string, updates: Partial<Goal>) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
  }

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  }

  const addPlannedPayment = (payment: PlannedPayment) => {
    setPlannedPayments(prev => [...prev, payment]);
  };

  const updatePlannedPayment = (id: string, updates: Partial<PlannedPayment>) => {
    setPlannedPayments(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deletePlannedPayment = (id: string) => {
    setPlannedPayments(prev => prev.filter(p => p.id !== id));
  };

  const updateSettings = (updates: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  const toggleWidget = (id: string) => {
    setWidgets(prev => prev.map(w => w.id === id ? { ...w, visible: !w.visible } : w));
  }

  return (
    <AppContext.Provider value={{
      accounts,
      transactions,
      budgets,
      goals,
      plannedPayments,
      settings,
      widgets,
      streaks,
      badges,
      addAccount,
      updateAccount,
      addTransaction,
      deleteTransaction,
      addBudget,
      deleteBudget,
      addGoal,
      updateGoal,
      deleteGoal,
      addPlannedPayment,
      updatePlannedPayment,
      deletePlannedPayment,
      updateSettings,
      toggleWidget
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
