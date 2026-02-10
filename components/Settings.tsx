import React from 'react';
import { useApp } from '../contexts/AppContext';
import { useLocalization } from '../contexts/LocalizationContext';
import { Calendar, Moon, Globe, Shield, ChevronRight, PieChart, Plus, Download, Eye, EyeOff, Cloud, CloudOff } from 'lucide-react';

export const SettingsPage = () => {
  const { settings, updateSettings } = useApp();
  const { language, setLanguage, t } = useLocalization();

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex items-center space-x-4 mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{t('settings')}</h2>
      </div>

      {/* Calendar Preference */}
      <section className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
              <Calendar size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">Calendar System</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Choose your preferred date format</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <button
            onClick={() => updateSettings({ calendar: 'EC' })}
            className={`p-4 rounded-xl border-2 text-left transition-all ${settings.calendar === 'EC'
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-500'
              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
          >
            <div className="font-bold text-lg mb-1 dark:text-white">Ethiopian 🇪🇹</div>
            <div className="text-xs text-gray-500">Geez Calendar</div>
          </button>

          <button
            onClick={() => updateSettings({ calendar: 'GC' })}
            className={`p-4 rounded-xl border-2 text-left transition-all ${settings.calendar === 'GC'
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-500'
              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
          >
            <div className="font-bold text-lg mb-1 dark:text-white">Gregorian 🌍</div>
            <div className="text-xs text-gray-500">International</div>
          </button>
        </div>
      </section>

      {/* Language Selection */}
      <section className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-green-100 text-green-600 rounded-lg">
            <Globe size={24} />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">{t('language')}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Choose your interface language</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'en', label: 'English' },
            { id: 'am', label: 'አማርኛ' },
            { id: 'or', label: 'Oromoo' }
          ].map((lang) => (
            <button
              key={lang.id}
              onClick={() => {
                setLanguage(lang.id as any);
                updateSettings({ language: lang.id as any });
              }}
              className={`py-3 px-2 rounded-xl border-2 text-center text-sm font-bold transition-all ${language === lang.id
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600'
                : 'border-gray-100 dark:border-gray-800 text-gray-500 hover:border-gray-200'
                }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </section>

      {/* Privacy Mode */}
      <section className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-yellow-100 text-yellow-600 rounded-lg">
              {settings.privacyMode ? <EyeOff size={24} /> : <Eye size={24} />}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">{t('privacy_mode')}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Hide balances on dashboard</p>
            </div>
          </div>
          <button
            onClick={() => updateSettings({ privacyMode: !settings.privacyMode })}
            className={`w-14 h-8 rounded-full p-1 transition-colors duration-200 ease-in-out ${settings.privacyMode ? 'bg-blue-600' : 'bg-gray-200'}`}
          >
            <div className={`w-6 h-6 rounded-full bg-white shadow transform transition-transform duration-200 ease-in-out ${settings.privacyMode ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>
      </section>

      {/* Appearance */}
      <section className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
              <Moon size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">Dark Mode</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Easy on the eyes</p>
            </div>
          </div>
          <button
            onClick={() => updateSettings({ darkMode: !settings.darkMode })}
            className={`w-14 h-8 rounded-full p-1 transition-colors duration-200 ease-in-out ${settings.darkMode ? 'bg-blue-600' : 'bg-gray-200'}`}
          >
            <div className={`w-6 h-6 rounded-full bg-white shadow transform transition-transform duration-200 ease-in-out ${settings.darkMode ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>
      </section>

      {/* Categories & Labels */}
      <section className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-pink-100 text-pink-600 rounded-lg">
              <PieChart size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">Categories & Labels</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Manage your tracking taxonomy</p>
            </div>
          </div>
          <button className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg">
            <Plus size={20} />
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {['Food', 'Rent', 'Salary', 'Transport', 'Healthcare', 'Social'].map(cat => (
            <span key={cat} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full text-xs font-semibold border border-transparent hover:border-blue-300 cursor-pointer transition-colors">
              {cat}
            </span>
          ))}
        </div>
      </section>

      {/* Security */}
      <section className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <button
          onClick={() => alert("Security Mockup: Biometric/PIN setup flow would start here.")}
          className="w-full flex items-center justify-between hover:opacity-80 transition-opacity"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 text-red-600 rounded-lg">
              <Shield size={24} />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-gray-900 dark:text-white">Security</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">PIN & Biometrics (FaceID/TouchID)</p>
            </div>
          </div>
          <ChevronRight className="text-gray-400" />
        </button>
      </section>

      {/* Data Management */}
      <section className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
            <span className="font-bold text-lg">💾</span>
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">Data Management</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Backup and restore your data</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => {
              const data = {
                accounts: JSON.parse(localStorage.getItem('borsa_accounts') || '[]'),
                transactions: JSON.parse(localStorage.getItem('borsa_transactions') || '[]'),
                settings: JSON.parse(localStorage.getItem('borsa_settings') || '{}')
              };
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `borsa_backup_${new Date().toISOString().split('T')[0]}.json`;
              a.click();
            }}
            className="flex items-center justify-center space-x-2 p-3 bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors border border-gray-100 dark:border-gray-700"
          >
            <Download size={18} />
            <span className="font-bold text-sm">Export JSON</span>
          </button>
          <button
            onClick={() => alert("To import, please select your Borsa backup file.")}
            className="flex items-center justify-center space-x-2 p-3 bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors border border-gray-100 dark:border-gray-700"
          >
            <Plus size={18} />
            <span className="font-bold text-sm">Import Data</span>
          </button>
        </div>
      </section>

      {/* Cloud Sync Mockup */}
      <section className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <Cloud size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">Cloud Sync (Beta)</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Keep your data safe in the cloud</p>
            </div>
          </div>
          <button
            onClick={() => alert("Cloud Sync is a premium feature currently in development for the Ethiopian market.")}
            className="px-4 py-2 bg-gray-100 dark:bg-slate-800 text-gray-500 rounded-lg text-xs font-bold"
          >
            Learn More
          </button>
        </div>
      </section>

      <div className="pt-8 text-center text-gray-400 text-sm">
        <p>Borsa v1.0.0</p>
        <p>Built for Ethiopia 🇪🇹</p>
        <div className="mt-4 flex items-center justify-center space-x-4">
          <a href="#" className="hover:text-blue-600 transition-colors underline">Privacy Policy</a>
          <span>•</span>
          <a href="#" className="hover:text-blue-600 transition-colors underline">Terms of Service</a>
        </div>
      </div>
    </div>
  );
};
