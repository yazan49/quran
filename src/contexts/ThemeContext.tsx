import React, { createContext, useContext, useMemo } from 'react';
import EStyleSheet from 'react-native-extended-stylesheet';
import { createAppStyle } from 'styles/AppStyle';

EStyleSheet.build(createAppStyle());

interface ThemeContextValue {
  /** Always 'dark' — the app doesn't support a light theme. */
  mode: 'dark';
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const value = useMemo<ThemeContextValue>(() => ({ mode: 'dark' }), []);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
};
