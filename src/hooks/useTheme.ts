import { useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '../store';
import { updatePreferences } from '../store/slices/userSlice';

const getStoredTheme = (): string => {
  try {
    return localStorage.getItem('signscribe-theme') || 'light';
  } catch {
    return 'light';
  }
};

const setStoredTheme = (theme: string) => {
  try {
    localStorage.setItem('signscribe-theme', theme);
  } catch {
    // Silently fail if localStorage is not available
  }
};

export const useTheme = () => {
  const { currentUser } = useAppSelector(state => state.user);
  const dispatch = useAppDispatch();

  // Use stored theme if user preferences aren't loaded yet
  const storedTheme = getStoredTheme();
  const theme = currentUser?.preferences?.theme || storedTheme;
  const colorblindMode = currentUser?.preferences?.colorblindMode || false;

  useEffect(() => {
    const root = document.documentElement;
    
    // Handle theme
    if (theme === 'system') {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', systemPrefersDark);
    } else {
      root.classList.toggle('dark', theme === 'dark');
    }
    
    // Handle colorblind mode
    root.classList.toggle('colorblind', colorblindMode);
    
    // Apply appropriate color scheme
    if (colorblindMode) {
      root.style.setProperty('--primary', theme === 'dark' ? '#fbbf24' : '#d97706'); // amber
      root.style.setProperty('--secondary', theme === 'dark' ? '#34d399' : '#059669'); // emerald
      root.style.setProperty('--accent', theme === 'dark' ? '#a78bfa' : '#7c3aed'); // violet
    } else {
      root.style.setProperty('--primary', theme === 'dark' ? '#60a5fa' : '#3b82f6'); // blue
      root.style.setProperty('--secondary', theme === 'dark' ? '#c084fc' : '#8b5cf6'); // purple
      root.style.setProperty('--accent', theme === 'dark' ? '#fb7185' : '#ec4899'); // pink
    }
  }, [theme, colorblindMode]);

  // Initialize theme from localStorage on first load
  useEffect(() => {
    if (!currentUser?.preferences?.theme) {
      const storedTheme = getStoredTheme();
      if (storedTheme && storedTheme !== 'light') {
        dispatch(updatePreferences({ theme: storedTheme as 'light' | 'dark' | 'system' }));
      }
    }
  }, [currentUser?.preferences?.theme, dispatch]);

  const setTheme = (newTheme: 'light' | 'dark' | 'system') => {
    setStoredTheme(newTheme);
    dispatch(updatePreferences({ theme: newTheme }));
  };

  const setColorblindMode = (enabled: boolean) => {
    dispatch(updatePreferences({ colorblindMode: enabled }));
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setTheme(nextTheme);
  };

  return {
    theme,
    colorblindMode,
    setTheme,
    setColorblindMode,
    toggleTheme,
    isDark: theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches),
  };
};