import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { SettingsPage } from './components/Settings';
import { TransactionForm } from './components/TransactionForm';
import { AccountModal } from './components/AccountModal';
import { BudgetModal } from './components/BudgetModal';
import { GoalModal } from './components/GoalModal';
import { Account, Transaction, Budget, Goal } from './types';
import { formatDisplayDate, toEthiopianDate } from './utils/dateUtils';
import { Wallet, PieChart, Calendar, TrendingDown, TrendingUp, Trash2, Plus, Target } from 'lucide-react';
import { PlannedPaymentsPage } from './components/PlannedPayments';
import { ReportsPage } from './components/ReportsPage';
import { LocalizationProvider, useLocalization } from './contexts/LocalizationContext';

const RecordsList = () => {
    const { transactions, settings, deleteTransaction } = useApp();

    const grouped = transactions.reduce((acc, tx) => {
        const dateKey = tx.date.split('T')[0];
        if (!acc[dateKey]) acc[dateKey] = [];
        acc[dateKey].push(tx);
        return acc;
    }, {} as Record<string, Transaction[]>);

    const sortedDates = Object.keys(grouped).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Records</h2>
                <div className="text-sm text-gray-500">
                    {settings.calendar === 'EC' ? 'Ethiopian Calendar' : 'Gregorian Calendar'}
                </div>
            </div>
            {sortedDates.length === 0 && <div className="text-center text-gray-500 py-10">No records found.</div>}
            {sortedDates.map(date => (
                <div key={date} className="bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                    <div className="bg-gray-50 dark:bg-slate-800/50 px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                        <span className="font-bold text-gray-700 dark:text-gray-300">{formatDisplayDate(grouped[date][0].date, settings.calendar)}</span>
                    </div>
                    {grouped[date].map(tx => (
                        <div key={tx.id} className="flex items-center justify-between p-4 border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-slate-800">
                            <div className="flex items-center space-x-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                                    }`}>
                                    {tx.type === 'income' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                                </div>
                                <div>
                                    <p className="font-bold text-gray-900 dark:text-white text-sm capitalize">{tx.category}</p>
                                    {tx.note && <p className="text-xs text-gray-500 dark:text-gray-400">{tx.note}</p>}
                                </div>
                            </div>
                            <div className="text-right">
                                <div className={`font-bold ${tx.type === 'income' ? 'text-green-600' : 'text-gray-900 dark:text-white'}`}>
                                    {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()}
                                </div>
                                <button onClick={() => deleteTransaction(tx.id)} className="text-xs text-red-400 hover:underline">Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
};

const BudgetsPage = ({ onAddBudget }: { onAddBudget: () => void }) => {
    const { budgets, transactions, settings, deleteBudget } = useApp();
    const calculateSpent = (budget: Budget) => {
        const now = new Date();
        const currentEC = toEthiopianDate(now);
        return transactions.filter(tx => {
            if (tx.type !== 'expense') return false;
            if (budget.category && budget.category !== tx.category) return false;
            const txDate = new Date(tx.date);
            const txEC = toEthiopianDate(txDate);
            if (settings.calendar === 'EC') {
                if (budget.period === 'monthly') return txEC.month === currentEC.month && txEC.year === currentEC.year;
                if (budget.period === 'yearly') return txEC.year === currentEC.year;
                if (budget.period === 'daily') return txEC.day === currentEC.day && txEC.month === currentEC.month && txEC.year === currentEC.year;
            } else {
                if (budget.period === 'monthly') return txDate.getMonth() === now.getMonth() && txDate.getFullYear() === now.getFullYear();
                if (budget.period === 'yearly') return txDate.getFullYear() === now.getFullYear();
                if (budget.period === 'daily') return txDate.getDate() === now.getDate() && txDate.getMonth() === now.getMonth() && txDate.getFullYear() === now.getFullYear();
            }
            return true;
        }).reduce((sum, tx) => sum + tx.amount, 0);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Budgets</h2>
                <button onClick={onAddBudget} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center space-x-2">
                    <Plus size={16} />
                    <span>Create Budget</span>
                </button>
            </div>
            {budgets.length === 0 && (
                <div className="text-center py-16 bg-white dark:bg-dark-card rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                    <PieChart className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">No budgets yet</h3>
                    <p className="text-gray-500 mb-6">Create a budget to track your spending.</p>
                    <button onClick={onAddBudget} className="text-blue-600 font-bold hover:underline">Create One Now</button>
                </div>
            )}
            <div className="grid gap-6 md:grid-cols-2">
                {budgets.map(budget => {
                    const spent = calculateSpent(budget);
                    const percent = Math.min(100, (spent / budget.amount) * 100);
                    const isOver = spent > budget.amount;
                    return (
                        <div key={budget.id} className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: budget.color }}></div>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">{budget.name}</h3>
                                    <p className="text-sm text-gray-500 capitalize">{budget.period} • {budget.category ? budget.category : 'All Categories'}</p>
                                </div>
                                <button onClick={() => deleteBudget(budget.id)} className="text-gray-400 hover:text-red-500">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                            <div className="mb-2">
                                <div className="flex justify-between text-sm mb-1">
                                    <span className={`${isOver ? 'text-red-500 font-bold' : 'text-gray-600 dark:text-gray-300'}`}>
                                        {spent.toLocaleString()} ETB
                                    </span>
                                    <span className="text-gray-400">of {budget.amount.toLocaleString()}</span>
                                </div>
                                <div className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full transition-all duration-500 ${isOver ? 'bg-red-500' : ''}`} style={{ width: `${percent}%`, backgroundColor: isOver ? undefined : budget.color }} />
                                </div>
                            </div>
                            <div className="flex justify-between items-center text-xs mt-4">
                                <span className="text-gray-400">{isOver ? 'Over budget!' : `${(budget.amount - spent).toLocaleString()} remaining`}</span>
                                <span className="px-2 py-1 bg-gray-100 dark:bg-slate-800 rounded text-gray-500">{settings.calendar === 'EC' ? '🇪🇹 EC' : '🌍 GC'}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const GoalsPage = ({ onAddGoal }: { onAddGoal: () => void }) => {
    const { goals, settings, deleteGoal, updateGoal } = useApp();
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Goals</h2>
                <button onClick={onAddGoal} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center space-x-2">
                    <Plus size={16} />
                    <span>Create Goal</span>
                </button>
            </div>
            {goals.length === 0 && (
                <div className="text-center py-16 bg-white dark:bg-dark-card rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                    <Target className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Dream big</h3>
                    <p className="text-gray-500 mb-6">Set a savings goal and track your progress.</p>
                    <button onClick={onAddGoal} className="text-blue-600 font-bold hover:underline">Set a Goal</button>
                </div>
            )}
            <div className="grid gap-6 md:grid-cols-2">
                {goals.map(goal => {
                    const percent = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
                    return (
                        <div key={goal.id} className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col justify-between">
                            <div className="flex justify-between items-start mb-6">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-lg" style={{ backgroundColor: goal.color }}>{goal.name[0]}</div>
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 dark:text-white">{goal.name}</h3>
                                        <p className="text-xs text-gray-500">Target: {formatDisplayDate(goal.targetDate, settings.calendar)}</p>
                                    </div>
                                </div>
                                <button onClick={() => deleteGoal(goal.id)} className="text-gray-400 hover:text-red-500">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between items-end">
                                    <span className="text-2xl font-bold text-gray-900 dark:text-white">{goal.currentAmount.toLocaleString()}</span>
                                    <span className="text-sm text-gray-500 mb-1">of {goal.targetAmount.toLocaleString()}</span>
                                </div>
                                <div className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${percent}%`, backgroundColor: goal.color }} />
                                </div>
                                <p className="text-xs text-gray-400 text-right mt-1">{Math.round(percent)}% completed</p>
                            </div>
                            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800 flex space-x-2">
                                <button
                                    className="flex-1 py-2 text-sm font-semibold bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-lg"
                                    onClick={() => {
                                        const add = prompt("Amount to add?");
                                        if (add) updateGoal(goal.id, { currentAmount: goal.currentAmount + parseFloat(add) });
                                    }}
                                >
                                    + Add Funds
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const AppContent = () => {
    const [activeTab, setActiveTab] = useState('home');
    const [isTxModalOpen, setIsTxModalOpen] = useState(false);
    const [isAccModalOpen, setIsAccModalOpen] = useState(false);
    const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
    const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
    const { accounts, addPlannedPayment, settings } = useApp();
    const { t } = useLocalization();

    const renderContent = () => {
        switch (activeTab) {
            case 'home': return <Dashboard onAddAccount={() => setIsAccModalOpen(true)} />;
            case 'transactions': return <RecordsList />;
            case 'settings': return <SettingsPage />;
            case 'budgets': return <BudgetsPage onAddBudget={() => setIsBudgetModalOpen(true)} />;
            case 'goals': return <GoalsPage onAddGoal={() => setIsGoalModalOpen(true)} />;
            case 'planned_payments': return <PlannedPaymentsPage onAddPayment={() => {
                const name = prompt("Payment Name?");
                const amount = prompt("Amount?");
                const category = prompt("Category?");
                if (name && amount && category) {
                    addPlannedPayment({
                        id: Date.now().toString(),
                        name,
                        amount: parseFloat(amount),
                        accountId: accounts[0]?.id || '1',
                        category,
                        dueDate: new Date().toISOString(),
                        frequency: 'monthly',
                        status: 'pending'
                    });
                }
            }} />;
            case 'reports': return (
                <div className="text-center py-20">
                    <PieChart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300">Detailed Reports</h2>
                    <p className="text-gray-500">Charts & Analytics coming soon.</p>
                </div>
            );
            default: return <Dashboard onAddAccount={() => setIsAccModalOpen(true)} />;
        }
    };

    return (
        <>
            <Layout activeTab={activeTab} setActiveTab={setActiveTab} onOpenTransactionModal={() => setIsTxModalOpen(true)}>
                {renderContent()}
            </Layout>
            {isTxModalOpen && <TransactionForm onClose={() => setIsTxModalOpen(false)} />}
            {isAccModalOpen && <AccountModal onClose={() => setIsAccModalOpen(false)} />}
            {isBudgetModalOpen && <BudgetModal onClose={() => setIsBudgetModalOpen(false)} />}
            {isGoalModalOpen && <GoalModal onClose={() => setIsGoalModalOpen(false)} />}
        </>
    );
};

const App = () => {
    return (
        <LocalizationProvider>
            <AppProvider>
                <AppContent />
            </AppProvider>
        </LocalizationProvider>
    );
};

export default App;
