import React, { createContext, useContext, useEffect, useState } from 'react';
import { I18nManager, NativeModules } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'helpers/Constants';

const LANGUAGE_STORAGE_KEY = 'quran.language';

export type AppLanguage = 'en' | 'ar';

/**
 * I18nManager.forceRTL only takes effect for native views created after it's
 * set — already-mounted layout doesn't re-flow. The native module tears down
 * and relaunches the app (not just a JS reload) so the whole view tree gets
 * rebuilt under the new direction.
 */
const applyRTLAndRestart = (lang: AppLanguage): void => {
  const shouldBeRTL = lang === 'ar';
  if (I18nManager.isRTL === shouldBeRTL) return;
  I18nManager.allowRTL(shouldBeRTL);
  I18nManager.forceRTL(shouldBeRTL);
  NativeModules.RestartModule?.restart();
};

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
    // Restart can kill the process (Android exits it outright), so the
    // storage write must land on disk first or the language choice is lost.
    AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang).then(() => applyRTLAndRestart(lang));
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
