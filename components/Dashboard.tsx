import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { useLocalization } from '../contexts/LocalizationContext';
import { formatDisplayDate, getGreeting, getHolidayForDate } from '../utils/dateUtils';
import { Plus, Wallet, TrendingUp, TrendingDown, MoreHorizontal, Target, Flame, Trophy } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { COLORS, ETHIOPIAN_BANKS } from '../constants';

export const Dashboard = ({ onAddAccount }: { onAddAccount: () => void }) => {
    const { accounts, transactions, settings, budgets, goals, widgets, plannedPayments, streaks, badges } = useApp();
    const { t } = useLocalization();

    const isBlur = settings.privacyMode;

    const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

    const data = transactions.slice(0, 7).reverse().map(t => ({
        name: formatDisplayDate(t.date, settings.calendar).split(',')[0],
        amount: t.amount,
    })).length > 0 ? transactions.slice(0, 7).reverse().map(t => ({
        name: formatDisplayDate(t.date, settings.calendar).split(',')[0],
        amount: t.amount,
    })) : [{ name: 'Mon', amount: 0 }, { name: 'Tue', amount: 0 }, { name: 'Wed', amount: 0 }, { name: 'Thu', amount: 0 }];

    const isVisible = (type: string) => widgets.find(w => w.type === type)?.visible !== false;
    const todayHoliday = getHolidayForDate(new Date());

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center space-x-2">
                        <p className="text-gray-500 dark:text-gray-400 text-sm">{formatDisplayDate(new Date().toISOString(), settings.calendar)}</p>
                        {todayHoliday && (
                            <span className="text-[10px] font-bold px-2 py-0.5 bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 rounded-md animate-pulse">
                                ✨ {todayHoliday.name}
                            </span>
                        )}
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{getGreeting('Abebe')}</h2>
                </div>
                <div className="flex items-center space-x-3">
                    {streaks.currentStreak > 0 && (
                        <div className="flex items-center space-x-1 px-3 py-1 bg-orange-100 text-orange-600 rounded-full dark:bg-orange-900/30 dark:text-orange-400 border border-orange-200 dark:border-orange-800 animate-bounce-slow">
                            <Flame size={14} fill="currentColor" />
                            <span className="text-xs font-bold">{streaks.currentStreak} Day Streak</span>
                        </div>
                    )}
                    <span className="text-xs font-bold px-3 py-1 bg-blue-100 text-blue-700 rounded-full dark:bg-blue-900 dark:text-blue-300">
                        {settings.calendar === 'EC' ? '🇪🇹 Ethiopian' : '🌍 Gregorian'}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left: Account Management (4 cols) */}
                <div className="lg:col-span-4 space-y-6">
                    {isVisible('accounts') && (
                        <section>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white">Accounts</h3>
                                <button onClick={onAddAccount} className="text-blue-600 text-sm font-semibold hover:underline">+ Add</button>
                            </div>

                            <div className="space-y-4">
                                {/* Total Balance Card */}
                                <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xl flex flex-col justify-between min-h-[160px] relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-32 bg-white opacity-5 rounded-full transform translate-x-10 -translate-y-10"></div>
                                    <div>
                                        <p className="text-gray-400 text-xs font-medium mb-1 uppercase tracking-wider">{t('total_balance')}</p>
                                        <h3 className={`text-2xl font-bold transition-all ${isBlur ? 'blur-md select-none' : ''}`}>
                                            {totalBalance.toLocaleString()} <span className="text-sm text-gray-400 font-normal">ETB</span>
                                        </h3>
                                    </div>
                                    <div className="flex items-center justify-between mt-4">
                                        <div className="flex items-center space-x-2">
                                            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                                                <TrendingUp size={16} />
                                            </div>
                                            <p className="text-xs font-bold text-green-400">+{income.toLocaleString()}</p>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center text-red-400">
                                                <TrendingDown size={16} />
                                            </div>
                                            <p className="text-xs font-bold text-red-400">-{expense.toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Accounts List */}
                                {accounts.map(acc => (
                                    <div key={acc.id} className="p-4 rounded-xl bg-white dark:bg-dark-card border border-gray-100 dark:border-gray-700 shadow-sm flex items-center justify-between group hover:border-blue-500 transition-colors">
                                        <div className="flex items-center space-x-3">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold ${acc.color || 'bg-blue-500'}`}>
                                                {acc.bankName[0]}
                                            </div>
                                            <div>
                                                <p className="text-gray-900 dark:text-white font-bold text-sm truncate">{acc.name}</p>
                                                <p className="text-gray-500 dark:text-gray-400 text-[10px]">{acc.bankName}</p>
                                            </div>
                                        </div>
                                        <p className={`text-sm font-bold text-gray-900 dark:text-white ${isBlur ? 'blur-sm select-none' : ''}`}>{acc.balance.toLocaleString()}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {isVisible('recent_transactions') && (
                        <section>
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Recent</h3>
                            <div className="bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                                {transactions.slice(0, 4).map((tx) => (
                                    <div key={tx.id} className="flex items-center justify-between p-3 border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                                        <div className="flex items-center space-x-3">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${tx.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                                {tx.type === 'income' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 dark:text-white text-[11px] capitalize">{tx.category}</p>
                                                <p className="text-[10px] text-gray-500">{formatDisplayDate(tx.date, settings.calendar)}</p>
                                            </div>
                                        </div>
                                        <div className={`text-xs font-bold ${tx.type === 'income' ? 'text-green-600' : 'text-gray-900 dark:text-white'}`}>
                                            {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>

                {/* Right: Analytics, Budgets & Goals (8 cols) */}
                <div className="lg:col-span-8 space-y-8">
                    {isVisible('chart') && (
                        <section className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white">Activity</h3>
                                <div className="flex space-x-2">
                                    <span className="text-[10px] text-green-500 font-bold bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded">Budget on track</span>
                                </div>
                            </div>
                            <div className="h-48 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={data}>
                                        <defs>
                                            <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} dy={10} />
                                        <YAxis hide />
                                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '10px' }} />
                                        <Area type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </section>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {isVisible('budgets') && (
                            <section>
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Budgets</h3>
                                <div className="space-y-4">
                                    {budgets.slice(0, 2).map(budget => {
                                        const percent = Math.min(100, (budget.spent / budget.amount) * 100);
                                        return (
                                            <div key={budget.id} className="bg-white dark:bg-dark-card p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="font-bold text-sm text-gray-700 dark:text-gray-200">{budget.name}</span>
                                                    <span className="text-[10px] font-bold text-gray-400 capitalize">{budget.period}</span>
                                                </div>
                                                <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                                    <div className={`h-full rounded-full ${percent > 90 ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${percent}%` }} />
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </section>
                        )}

                        {isVisible('goals') && (
                            <section>
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Goals</h3>
                                <div className="space-y-4">
                                    {goals.slice(0, 2).map(goal => (
                                        <div key={goal.id} className="bg-white dark:bg-dark-card p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-lg flex items-center justify-center">
                                                <Target size={20} />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-sm text-gray-900 dark:text-white">{goal.name}</p>
                                                <div className="h-1 w-full bg-gray-100 dark:bg-gray-700 rounded-full mt-2">
                                                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(goal.currentAmount / goal.targetAmount) * 100}%` }} />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>

                    {isVisible('planned_payments') && (
                        <section>
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Planned Payments</h3>
                            <div className="grid gap-4 md:grid-cols-2">
                                {plannedPayments.slice(0, 2).map(pp => (
                                    <div key={pp.id} className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100 dark:border-blue-900/30 flex justify-between items-center">
                                        <div>
                                            <p className="font-bold text-sm text-blue-900 dark:text-blue-100">{pp.name}</p>
                                            <p className="text-[10px] text-blue-600 dark:text-blue-400">{formatDisplayDate(pp.dueDate, settings.calendar)}</p>
                                        </div>
                                        <p className="font-bold text-blue-900 dark:text-blue-100 text-xs">{pp.amount.toLocaleString()} ETB</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    <section>
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Achievements</h3>
                        <div className="bg-white dark:bg-dark-card p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                            <div className="flex flex-wrap gap-4">
                                {badges.length === 0 ? (
                                    <div className="flex items-center space-x-3 grayscale opacity-50">
                                        <div className="w-12 h-12 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center border-2 border-dashed border-gray-300">
                                            <Trophy size={24} className="text-gray-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-400">Meskerem Master</p>
                                            <p className="text-[10px] text-gray-400">Stay under budget for 30 days</p>
                                        </div>
                                    </div>
                                ) : (
                                    badges.map(badge => (
                                        <div key={badge.id} className="flex items-center space-x-3 p-2 bg-yellow-50 dark:bg-yellow-900/10 rounded-xl border border-yellow-100 dark:border-yellow-900/30">
                                            <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-white shadow-lg shadow-yellow-400/30">
                                                <Trophy size={20} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-yellow-800 dark:text-yellow-200">{badge.name}</p>
                                                <p className="text-[9px] text-yellow-600 dark:text-yellow-400">{badge.description}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};
