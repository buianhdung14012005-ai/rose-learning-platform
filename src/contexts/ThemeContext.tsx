import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ThemeId } from '../types';

const LOCAL_THEME_KEY = 'rose_theme_local_v1';

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (next: ThemeId) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function readInitialTheme(): ThemeId {
  try {
    const saved = localStorage.getItem(LOCAL_THEME_KEY);
    if (saved === 'pastel-pink' || saved === 'pastel-sky-blue') {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'pastel-pink';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeId>(readInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'pastel-pink' ? '#E88EAE' : '#77B9E4');
    }
    try {
      localStorage.setItem(LOCAL_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const setTheme = (next: ThemeId) => {
    setThemeState(next);
  };

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'pastel-pink' ? 'pastel-sky-blue' : 'pastel-pink'));
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
