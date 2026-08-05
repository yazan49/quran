import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'helpers/Constants';

const LANGUAGE_STORAGE_KEY = 'quran.language';

export type AppLanguage = 'en' | 'ar';

interface LanguageContextValue {
  language: AppLanguage;
  toggle: () => void;
  setLanguage: (lang: AppLanguage) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguageState] = useState<AppLanguage>('en');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(LANGUAGE_STORAGE_KEY).then(stored => {
      if (stored === 'en' || stored === 'ar') {
        setLanguageState(stored);
        Constants.language = stored;
      }
      setHydrated(true);
    });
  }, []);

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    Constants.language = lang;
    AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  };

  const value: LanguageContextValue = {
    language,
    toggle: () => setLanguage(language === 'en' ? 'ar' : 'en'),
    setLanguage,
  };

  if (!hydrated) return null;

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = (): LanguageContextValue => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider');
  return ctx;
};
