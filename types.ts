export type CalendarType = 'GC' | 'EC';

export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Account {
  id: string;
  name: string;
  bankName: string;
  balance: number;
  color: string;
  currency: string;
}

export interface Transaction {
  id: string;
  accountId: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // ISO String
  note?: string;
  labels?: string[];
}

export interface Budget {
  id: string;
  name: string;
  amount: number;
  spent: number; // Kept for type compatibility, but calculation should be dynamic
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  category?: string; // If null, applies to all
  color: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // ISO String
  linkedAccountId?: string;
  color: string;
  icon: string;
}

export interface PlannedPayment {
  id: string;
  name: string;
  amount: number;
  accountId: string;
  category: string;
  dueDate: string; // ISO String
  frequency: 'once' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  status: 'pending' | 'completed' | 'skipped';
}

export interface Holiday {
  name: string;
  date: string; // MM-DD in EC
  type: 'religious' | 'national';
}

export interface Settings {
  calendar: CalendarType;
  currency: string;
  darkMode: boolean;
  language: 'en' | 'am' | 'or';
  showEthiopianHolidays: boolean;
  privacyMode: boolean;
}

export interface DashboardWidget {
  id: string;
  type: 'accounts' | 'budgets' | 'goals' | 'recent_transactions' | 'chart' | 'planned_payments';
  visible: boolean;
  order: number;
}
export interface Streak {
  currentStreak: number;
  lastLoggingDate: string; // ISO String
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  awardedAt: string; // ISO String
}
