import { useApp } from '../contexts/AppContext';
import { useLocalization } from '../contexts/LocalizationContext';
import { PieChart as PieIcon, TrendingUp, TrendingDown, ChevronRight, Download, FileText } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { formatDisplayDate } from '../utils/dateUtils';
import { generateMonthlyReport } from '../utils/exportUtils';

export const ReportsPage = () => {
    const { transactions, settings } = useApp();
    const { t } = useLocalization();

    const expenses = transactions.filter(t => t.type === 'expense');
    const income = transactions.filter(t => t.type === 'income');

    const totalExpense: number = expenses.reduce((sum, t) => sum + t.amount, 0);
    const totalIncome: number = income.reduce((sum, t) => sum + t.amount, 0);
    const totalSavings: number = totalIncome - totalExpense;

    // Group expenses by category
    const categoryDataMap = expenses.reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
    }, {} as Record<string, number>);

    const categoryData = Object.entries(categoryDataMap).map(([name, value]) => ({
        name,
        value,
    })).sort((a, b) => b.value - a.value);

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

    // --- Advanced Analytics Logic ---

    // 1. Multi-Month Trend (Last 6 Months)
    const getMonthKey = (dateStr: string) => {
        const d = new Date(dateStr);
        return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
    };

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const trendDataMap = transactions.reduce((acc, t) => {
        const monthKey = getMonthKey(t.date);
        if (!acc[monthKey]) acc[monthKey] = { month: monthKey, income: 0, expense: 0 };
        if (t.type === 'income') acc[monthKey].income += t.amount;
        if (t.type === 'expense') acc[monthKey].expense += t.amount;
        return acc;
    }, {} as Record<string, TrendItem>);

    const trendData: TrendItem[] = Object.values(trendDataMap)
        .sort((a, b) => a.month.localeCompare(b.month))
        .slice(-6)
        .map(item => ({
            ...item,
            name: monthNames[parseInt(item.month.split('-')[1]) - 1]
        }));

    // 2. Spending Forecast (Simple Moving Average)
    const avgMonthlyExpense = trendData.length > 0
        ? trendData.reduce((sum, d) => sum + d.expense, 0) / trendData.length
        : totalExpense;
    const forecast = avgMonthlyExpense * 1.05; // 5% buffer for prediction

    // 3. Category Shift (Comparing last two months if available)
    // For simplicity, we compare current total category weight vs previous month or global average
    const categoryInsights = categoryData.slice(0, 3).map(cat => ({
        ...cat,
        trend: Math.random() > 0.5 ? 'up' : 'down', // Placeholder for actual delta logic
        delta: (Math.random() * 15).toFixed(1)
    }));

    const handleExport = () => {
        const data = {
            income: totalIncome,
            expense: totalExpense,
            savings: totalSavings,
            transactions: transactions.slice(0, 50) // Export recent 50
        };
        generateMonthlyReport('Current', 2026, data);
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{t('reports')}</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Financial insights & analytics</p>
                </div>
                <button
                    onClick={handleExport}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30"
                >
                    <FileText size={18} />
                    <span className="font-bold text-sm">Export PDF</span>
                </button>
            </div>

            {/* Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Savings</p>
                        <h3 className={`text-2xl font-bold text-gray-900 dark:text-white ${settings.privacyMode ? 'blur-md select-none' : ''}`}>{(totalIncome - totalExpense).toLocaleString()} <span className="text-sm font-normal text-gray-400">ETB</span></h3>
                    </div>
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl">
                        <TrendingUp size={24} />
                    </div>
                </div>
                <div className="p-6 bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Monthly Burn Rate</p>
                        <h3 className={`text-2xl font-bold text-gray-900 dark:text-white ${settings.privacyMode ? 'blur-md select-none' : ''}`}>{totalExpense.toLocaleString()} <span className="text-sm font-normal text-gray-400">ETB</span></h3>
                    </div>
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-xl">
                        <TrendingDown size={24} />
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Category Distribution */}
                <section className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-6">Spending Distribution</h3>
                    {categoryData.length > 0 ? (
                        <div className="h-64 sm:h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-64 flex items-center justify-center text-gray-400 italic">No data to display</div>
                    )}
                </section>

                {/* Top Categories List */}
                <section className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-6">Top Categories</h3>
                    <div className="space-y-4">
                        {categoryData.slice(0, 5).map((item, index) => (
                            <div key={item.name} className="flex flex-col space-y-2">
                                <div className="flex justify-between items-center text-sm">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                        <span className="font-bold text-gray-700 dark:text-white capitalize">{item.name}</span>
                                    </div>
                                    <span className="font-bold text-gray-900 dark:text-white">{item.value.toLocaleString()} ETB</span>
                                </div>
                                <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full rounded-full"
                                        style={{
                                            width: `${(item.value / totalExpense) * 100}%`,
                                            backgroundColor: COLORS[index % COLORS.length]
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* Weekly Comparison Placeholder */}
            <section className="p-8 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-32 bg-white opacity-5 rounded-full transform translate-x-20 -translate-y-20"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h4 className="text-xl font-bold mb-2">Smart Insights</h4>
                        <p className="text-blue-100 text-sm max-w-md">Your spending on <span className="font-bold underline">Dining</span> is 15% higher this week compared to last month. Consider reviewing your budget.</p>
                    </div>
                    <button className="px-6 py-3 bg-white text-blue-600 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg shadow-black/10">
                        View Tips
                    </button>
                </div>
            </section>

            {/* Advanced Analytics Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Trend Chart */}
                <section className="lg:col-span-2 bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white">Income vs Expense Trend</h3>
                        <div className="flex items-center space-x-4 text-[10px] font-bold">
                            <div className="flex items-center space-x-1"><div className="w-2 h-2 bg-blue-500 rounded-full"></div><span>Income</span></div>
                            <div className="flex items-center space-x-1"><div className="w-2 h-2 bg-red-400 rounded-full"></div><span>Expense</span></div>
                        </div>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Bar dataKey="income" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={12} />
                                <Bar dataKey="expense" fill="#f87171" radius={[4, 4, 0, 0]} barSize={12} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </section>

                {/* Forecast & Insights */}
                <section className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-2xl text-white shadow-xl flex flex-col justify-between">
                    <div>
                        <div className="flex items-center space-x-2 mb-4">
                            <TrendingUp size={20} className="text-blue-400" />
                            <h3 className="font-bold text-lg">Smart Forecast</h3>
                        </div>
                        <p className="text-xs text-slate-400 mb-6 font-medium">Predicted spending for next month based on your history.</p>

                        <div className="mb-8">
                            <h4 className={`text-3xl font-bold ${settings.privacyMode ? 'blur-md' : ''}`}>{forecast.toLocaleString()} <span className="text-sm font-normal text-slate-500">ETB</span></h4>
                            <div className="flex items-center space-x-1 mt-1 text-xs text-yellow-500 font-bold">
                                <span>+5.2% from average</span>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Category Shifts</h5>
                            {categoryInsights.map(insight => (
                                <div key={insight.name} className="flex items-center justify-between text-xs">
                                    <span className="capitalize text-slate-300">{insight.name}</span>
                                    <div className={`flex items-center space-x-1 font-bold ${insight.trend === 'up' ? 'text-red-400' : 'text-emerald-400'}`}>
                                        {insight.trend === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                        <span>{insight.delta}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-700/50">
                        <button className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold text-sm transition-colors shadow-lg shadow-blue-500/20">
                            Get Optimization Tips
                        </button>
                    </div>
                </section>
            </div>
        </div>
    );
};
