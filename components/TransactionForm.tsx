import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants';
import { TransactionType } from '../types';
import { parseSms } from '../utils/smsParser';
import { useLocalization } from '../contexts/LocalizationContext';

interface TransactionFormProps {
  onClose: () => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onClose }) => {
  const { addTransaction, accounts } = useApp();
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [note, setNote] = useState('');
  const [smsText, setSmsText] = useState('');
  const [isSmsMode, setIsSmsMode] = useState(false);
  const { t } = useLocalization();

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !accountId || !category) return;

    addTransaction({
      id: Date.now().toString(),
      type,
      amount: parseFloat(amount),
      category,
      accountId,
      date: new Date().toISOString(),
      note,
    });
    onClose();
  };

  const handleSmsPaste = (text: string) => {
    setSmsText(text);
    const parsed = parseSms(text);
    if (parsed) {
      setType(parsed.type);
      setAmount(parsed.amount.toString());
      setNote(parsed.rawSms);
      // Try to match description to category or leave for manual selection
      const potentialCategory = categories.find(c => parsed.description.toLowerCase().includes(c.name.toLowerCase()));
      if (potentialCategory) setCategory(potentialCategory.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none">
      <div
        className="absolute inset-0 bg-black/60 pointer-events-auto backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg bg-white dark:bg-dark-card rounded-t-2xl sm:rounded-2xl shadow-2xl pointer-events-auto transform transition-transform duration-300">
        <form onSubmit={handleSubmit} className="flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t('add_transaction')}</h2>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setIsSmsMode(!isSmsMode)}
                className={`text-[10px] font-bold px-2 py-1 rounded-md transition-colors ${isSmsMode ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-500'}`}
              >
                SMS Scan
              </button>
              <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-gray-400">
                <X size={24} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-6 overflow-y-auto">
            {isSmsMode && (
              <div className="animate-slide-down">
                <label className="block text-sm font-medium text-blue-600 dark:text-blue-400 mb-2">Paste Bank SMS Here</label>
                <textarea
                  value={smsText}
                  onChange={(e) => handleSmsPaste(e.target.value)}
                  placeholder="e.g. Your account ... has been credited with..."
                  className="w-full p-3 text-xs bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-700 dark:text-gray-300 h-20 resize-none"
                />
              </div>
            )}

            {/* Type Switcher */}
            <div className="flex p-1 bg-gray-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => setType('expense')}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${type === 'expense'
                    ? 'bg-white dark:bg-slate-700 text-red-600 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400'
                  }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setType('income')}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${type === 'income'
                    ? 'bg-white dark:bg-slate-700 text-green-600 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400'
                  }`}
              >
                Income
              </button>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Amount (ETB)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full text-3xl font-bold p-4 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900 dark:text-white placeholder-gray-300"
                autoFocus
              />
            </div>

            {/* Category Grid */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
              <div className="grid grid-cols-4 gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex flex-col items-center p-2 rounded-xl border transition-all ${category === cat.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-transparent hover:bg-gray-50 dark:hover:bg-slate-800'
                      }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-1 ${cat.color} bg-opacity-20`}>
                      {/* Placeholder for dynamic icon, using first letter for now if no icon lib match */}
                      <span className="text-lg font-bold">{cat.name[0]}</span>
                    </div>
                    <span className="text-xs text-center text-gray-600 dark:text-gray-400 truncate w-full">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Account Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Account</label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full p-3 bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.name} - {acc.bankName}</option>
                ))}
              </select>
            </div>

            {/* Note */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Note (Optional)</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full p-3 bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="What was this for?"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-slate-800/50 rounded-b-2xl">
            <button
              type="submit"
              disabled={!amount || !category}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-slate-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 flex items-center justify-center space-x-2 transition-all"
            >
              <Check size={20} />
              <span>{t('save')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
