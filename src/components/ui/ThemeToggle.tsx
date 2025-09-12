import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { theme, setTheme } = useTheme();

  const themeOptions = [
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'dark', icon: Moon, label: 'Dark' },
  ] as const;

  const currentIndex = themeOptions.findIndex(option => option.value === theme);
  const currentTheme = themeOptions[currentIndex] || themeOptions[0]; // Default to light if system theme
  
  const handleCycleTheme = () => {
    const nextIndex = (currentIndex + 1) % themeOptions.length;
    const nextTheme = themeOptions[nextIndex];
    setTheme(nextTheme.value);
  };

  return (
    <button
      onClick={handleCycleTheme}
      className={`p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors ${className}`}
      aria-label={`Current theme: ${currentTheme.label}. Click to cycle themes.`}
      title={`Current: ${currentTheme.label} theme. Click to cycle.`}
    >
      <currentTheme.icon className="h-5 w-5" />
    </button>
  );
};