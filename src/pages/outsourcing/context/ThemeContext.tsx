import React, { ReactNode } from 'react';
import { useTheme as useGlobalTheme } from '../../homepage/context/ThemeContext';

export type ThemeMode = 'light' | 'dark' | 'system';

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  return <>{children}</>;
};

export const useTheme = () => {
  const { theme, toggleTheme, setTheme: setGlobalTheme } = useGlobalTheme();
  const setTheme = (newTheme: ThemeMode) => {
    if (newTheme === 'system') {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      setGlobalTheme(prefersDark ? 'dark' : 'light');
    } else {
      setGlobalTheme(newTheme);
    }
  };
  return {
    theme: theme as ThemeMode,
    resolvedTheme: theme,
    setTheme,
    toggleTheme,
    isDark: theme === 'dark',
  };
};
