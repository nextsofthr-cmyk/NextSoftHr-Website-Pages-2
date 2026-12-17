import React from 'react';
import { useTheme as useGlobalTheme } from '../../homepage/context/ThemeContext';

export type Theme = 'light' | 'dark';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <>{children}</>;
};

export const useTheme = () => {
  const { theme, toggleTheme, setTheme } = useGlobalTheme();
  return { theme, isDark: theme === 'dark', toggleTheme, setTheme };
};
