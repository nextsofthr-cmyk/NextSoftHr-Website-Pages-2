import { useTheme as useGlobalTheme } from '../../homepage/context/ThemeContext';

export type Theme = 'light' | 'dark' | 'system';

export function useTheme() {
  const { theme, toggleTheme, setTheme: setGlobalTheme } = useGlobalTheme();
  const setTheme = (newTheme: Theme) => {
    if (newTheme === 'system') {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      setGlobalTheme(prefersDark ? 'dark' : 'light');
    } else {
      setGlobalTheme(newTheme);
    }
  };
  return { theme: theme as Theme, resolvedTheme: theme, setTheme, toggleTheme };
}
