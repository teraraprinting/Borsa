import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'am' | 'or';

interface LocalizationContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
    en: {
        'home': 'Home',
        'records': 'Records',
        'planned': 'Planned',
        'budgets': 'Budgets',
        'goals': 'Goals',
        'reports': 'Reports',
        'settings': 'Settings',
        'total_balance': 'Total Balance',
        'recent_transactions': 'Recent Transactions',
        'greeting_morning': 'Good Morning',
        'greeting_afternoon': 'Good Afternoon',
        'greeting_evening': 'Good Evening',
        'add_account': 'Add Account',
        'add_transaction': 'Add Transaction',
        'privacy_mode': 'Privacy Mode',
        'language': 'Language',
        'save': 'Save',
        'cancel': 'Cancel',
    },
    am: {
        'home': 'መነሻ',
        'records': 'መዝገቦች',
        'planned': 'የታቀዱ',
        'budgets': 'በጀቶች',
        'goals': 'ግብዎች',
        'reports': 'ሪፖርቶች',
        'settings': 'ቅንብሮች',
        'total_balance': 'አጠቃላይ ቀሪ ሂሳብ',
        'recent_transactions': 'የቅርብ ጊዜ ግብይቶች',
        'greeting_morning': 'እንደምን አደሩ',
        'greeting_afternoon': 'እንደምን ዋሉ',
        'greeting_evening': 'እንደምን አመሹ',
        'add_account': 'አካውንት ጨምር',
        'add_transaction': 'ግብይት ጨምር',
        'privacy_mode': 'የግላዊነት ሁኔታ',
        'language': 'ቋንቋ',
        'save': 'አስቀምጥ',
        'cancel': 'ሰርዝ',
    },
    or: {
        'home': 'Mana',
        'records': 'Galmeewwan',
        'planned': 'Karoorfaman',
        'budgets': 'Bajata',
        'goals': 'Galma',
        'reports': 'Gabaasa',
        'settings': 'Sajoo',
        'total_balance': 'Harka jiru',
        'recent_transactions': 'Daldala dhihoo',
        'greeting_morning': 'Akkam bulte',
        'greeting_afternoon': 'Akkam oolte',
        'greeting_evening': 'Akkam galte',
        'add_account': 'Herrega dabali',
        'add_transaction': 'Daldala dabali',
        'privacy_mode': 'Haala dhuunfaa',
        'language': 'Afaan',
        'save': 'Oolchi',
        'cancel': 'Haquu',
    }
};

const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined);

export const LocalizationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [language, setLanguageState] = useState<Language>(() => {
        return (localStorage.getItem('borsa_language') as Language) || 'en';
    });

    const setLanguage = (lang: Language) => {
        setLanguageState(lang);
        localStorage.setItem('borsa_language', lang);
    };

    const t = (key: string) => {
        return translations[language][key] || key;
    };

    return (
        <LocalizationContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LocalizationContext.Provider>
    );
};

export const useLocalization = () => {
    const context = useContext(LocalizationContext);
    if (!context) {
        throw new Error('useLocalization must be used within a LocalizationProvider');
    }
    return context;
};
