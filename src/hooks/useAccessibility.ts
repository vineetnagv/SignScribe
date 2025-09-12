import { useEffect } from 'react';
import { useAppSelector } from '../store';

export const useAccessibility = () => {
  const { currentUser } = useAppSelector(state => state.user);
  const settings = useAppSelector(state => state.settings);
  const fontSize = settings.fontSize || 'medium';
  const reducedMotion = settings.reducedMotion || currentUser?.preferences?.reducedMotion || false;

  useEffect(() => {
    const root = document.documentElement;
    
    // Apply font size with enhanced mapping
    const fontSizeMap = {
      'small': '0.875rem',      // 14px
      'medium': '1rem',         // 16px (default)
      'large': '1.125rem',      // 18px
      'extra-large': '1.25rem'  // 20px
    };
    
    const selectedSize = fontSizeMap[fontSize as keyof typeof fontSizeMap] || fontSizeMap.medium;
    root.style.fontSize = selectedSize;
    
    // Add data attribute for CSS targeting
    root.setAttribute('data-font-size', fontSize);

    // Apply reduced motion
    if (reducedMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }

    // Announce font size changes to screen readers
    if (fontSize !== 'medium') {
      announceToScreenReader(`Font size changed to ${fontSize.replace('-', ' ')}`);
    }

  }, [fontSize, reducedMotion]);

  const announceToScreenReader = (message: string) => {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.classList.add('sr-only');
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  };

  return { announceToScreenReader };
};