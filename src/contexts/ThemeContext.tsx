import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import EStyleSheet from 'react-native-extended-stylesheet';
import { ColorMode, createAppStyle, setCurrentColorMode } from 'styles/AppStyle';

const THEME_STORAGE_KEY = 'quran.themeOverride';

interface ThemeContextValue {
  mode: ColorMode;
  /** null = following the system appearance */
  override: ColorMode | null;
  toggle: () => void;
  setOverride: (mode: ColorMode | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [systemMode, setSystemMode] = useState<ColorMode>(
    Appearance.getColorScheme() === 'dark' ? 'dark' : 'light'
  );
  const [override, setOverrideState] = useState<ColorMode | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then(stored => {
      if (stored === 'light' || stored === 'dark') {
        setOverrideState(stored);
      }
      setHydrated(true);
    });

    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemMode(colorScheme === 'dark' ? 'dark' : 'light');
    });
    return () => subscription.remove();
  }, []);

  const mode = override ?? systemMode;

  useEffect(() => {
    if (!hydrated) return;
    setCurrentColorMode(mode);
    EStyleSheet.build(createAppStyle(mode));
  }, [mode, hydrated]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      override,
      toggle: () => setOverrideState(mode === 'dark' ? 'light' : 'dark'),
      setOverride: next => {
        setOverrideState(next);
        if (next) {
          AsyncStorage.setItem(THEME_STORAGE_KEY, next);
        } else {
          AsyncStorage.removeItem(THEME_STORAGE_KEY);
        }
      },
    }),
    [mode, override]
  );

  if (!hydrated) return null;

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
};
