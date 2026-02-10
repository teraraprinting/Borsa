import React, { useState } from 'react';
import { Menu, X, Home, Wallet, PieChart, Calendar, Settings, Moon, Sun, Plus, LogOut, User, Target, TrendingUp, ChevronDown } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useLocalization } from '../contexts/LocalizationContext';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenTransactionModal: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onOpenTransactionModal }) => {
  const { settings, updateSettings } = useApp();
  const { t } = useLocalization();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleTheme = () => {
    updateSettings({ darkMode: !settings.darkMode });
  };

  const menuItems = [
    { id: 'home', label: t('home'), icon: Home },
    { id: 'transactions', label: t('records'), icon: Wallet },
    { id: 'planned_payments', label: t('planned'), icon: Calendar },
    { id: 'budgets', label: t('budgets'), icon: PieChart },
    { id: 'goals', label: t('goals'), icon: Target },
    { id: 'reports', label: t('reports'), icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg transition-colors duration-200 flex overflow-hidden">
      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white dark:bg-dark-card border-r border-gray-200 dark:border-gray-700
        transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-6 flex items-center justify-between">
            <div className="relative group">
              <button className="flex items-center space-x-2 text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent group-hover:opacity-80 transition-opacity">
                <span>Borsa</span>
                <ChevronDown size={18} className="text-blue-600 mt-1" />
              </button>
              {/* Dropdown Menu */}
              <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-dark-card border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <button onClick={() => setActiveTab('settings')} className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center space-x-2 text-gray-700 dark:text-gray-300 rounded-t-xl">
                  <Settings size={16} />
                  <span>{t('settings')}</span>
                </button>
                <button onClick={() => setActiveTab('reports')} className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center space-x-2 text-gray-700 dark:text-gray-300">
                  <TrendingUp size={16} />
                  <span>{t('reports')}</span>
                </button>
                <div className="border-t border-gray-100 dark:border-gray-700"></div>
                <button className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 flex items-center space-x-2 text-gray-400 dark:text-gray-500 cursor-not-allowed">
                  <Plus size={16} />
                  <span>Future Modules</span>
                </button>
              </div>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400">
              <X size={24} />
            </button>
          </div>

          {/* User Profile Snippet */}
          <div className="px-6 pb-6">
            <div className="flex items-center space-x-3 p-3 bg-blue-50 dark:bg-slate-800 rounded-xl">
              <div className="w-10 h-10 rounded-full bg-blue-200 dark:bg-blue-900 flex items-center justify-center text-blue-700 dark:text-blue-200 font-bold">
                AB
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">Abebe Bikila</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Free Account</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${activeTab === item.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}

            <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-700">
              <button
                onClick={() => {
                  setActiveTab('settings');
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'settings'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
              >
                <Settings size={20} />
                <span>{t('settings')}</span>
              </button>
            </div>
          </nav>

          {/* Footer Actions */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={toggleTheme}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 mb-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {settings.darkMode ? <Sun size={18} /> : <Moon size={18} />}
              <span>{settings.darkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 bg-white dark:bg-dark-card border-b border-gray-200 dark:border-gray-700 z-10">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-gray-600 dark:text-gray-300">
            <Menu size={24} />
          </button>
          <span className="font-bold text-lg text-gray-900 dark:text-white capitalize">{activeTab}</span>
          <div className="w-8" /> {/* Spacer for centering */}
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-dark-bg p-4 pb-24 lg:p-8">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </div>

        {/* Floating Action Button */}
        <button
          onClick={onOpenTransactionModal}
          className="fixed right-6 bottom-6 lg:right-10 lg:bottom-10 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-xl shadow-blue-600/40 transform transition-transform hover:scale-105 active:scale-95 z-30"
        >
          <Plus size={24} strokeWidth={3} />
        </button>
      </main>
    </div>
  );
};
