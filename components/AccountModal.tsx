import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { ETHIOPIAN_BANKS, COLORS } from '../constants';

export const AccountModal = ({ onClose }: { onClose: () => void }) => {
  const { addAccount } = useApp();
  const [name, setName] = useState('');
  const [bank, setBank] = useState(ETHIOPIAN_BANKS[0]);
  const [balance, setBalance] = useState('');
  const [color, setColor] = useState(COLORS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !balance) return;

    addAccount({
      id: Date.now().toString(),
      name,
      bankName: bank,
      balance: parseFloat(balance),
      color,
      currency: 'ETB'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-black/60 pointer-events-auto backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white dark:bg-dark-card rounded-2xl shadow-2xl pointer-events-auto p-6 m-4">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add Account</h2>
            <button onClick={onClose} className="text-gray-500"><X size={24}/></button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Account Name</label>
                <input 
                    type="text" 
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. My Savings"
                    className="w-full p-3 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                />
            </div>
            
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bank</label>
                <select 
                    value={bank}
                    onChange={e => setBank(e.target.value)}
                    className="w-full p-3 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                >
                    {ETHIOPIAN_BANKS.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Initial Balance</label>
                <input 
                    type="number" 
                    value={balance}
                    onChange={e => setBalance(e.target.value)}
                    placeholder="0.00"
                    className="w-full p-3 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                />
            </div>

            <div>
                 <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Color Tag</label>
                 <div className="flex space-x-2">
                     {COLORS.map(c => (
                         <button 
                            key={c}
                            type="button"
                            onClick={() => setColor(c)}
                            className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-gray-900 dark:border-white' : 'border-transparent'}`}
                            style={{ backgroundColor: c }}
                         />
                     ))}
                 </div>
            </div>

            <button
              type="submit"
              disabled={!name || !balance}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
            >
              <Check size={20} />
              <span>Create Account</span>
            </button>
        </form>
      </div>
    </div>
  );
}
