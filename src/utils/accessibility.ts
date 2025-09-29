/**
 * Accessibility utilities for WCAG compliance and enhanced user experience
 */

import { logColorValidation } from './colorContrast';

/**
 * Focus management utilities
 */
export class FocusManager {
  private static stack: HTMLElement[] = [];

  /**
   * Trap focus within a container element
   */
  static trapFocus(container: HTMLElement): () => void {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    };

    container.addEventListener('keydown', handleTabKey);

    // Focus the first element
    firstElement?.focus();

    // Return cleanup function
    return () => {
      container.removeEventListener('keydown', handleTabKey);
    };
  }

  /**
   * Save current focus and restore later
   */
  static saveFocus(): () => void {
    const currentFocus = document.activeElement as HTMLElement;
    this.stack.push(currentFocus);

    return () => {
      const savedFocus = this.stack.pop();
      savedFocus?.focus();
    };
  }

  /**
   * Move focus to element and announce to screen readers
   */
  static moveFocusTo(element: HTMLElement, announce?: string) {
    element.focus();

    if (announce) {
      this.announceToScreenReader(announce);
    }
  }

  /**
   * Announce message to screen readers
   */
  static announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite') {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', priority);
    announcement.setAttribute('aria-atomic', 'true');
    announcement.setAttribute('class', 'sr-only');
    announcement.textContent = message;

    document.body.appendChild(announcement);

    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }
}

/**
 * ARIA utilities
 */
export class AriaUtils {
  /**
   * Generate unique ID for ARIA relationships
   */
  static generateId(prefix: string = 'aria'): string {
    return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Set up ARIA describedby relationship
   */
  static linkDescription(element: HTMLElement, description: HTMLElement): string {
    const id = this.generateId('desc');
    description.id = id;
    element.setAttribute('aria-describedby', id);
    return id;
  }

  /**
   * Set up ARIA labelledby relationship
   */
  static linkLabel(element: HTMLElement, label: HTMLElement): string {
    const id = this.generateId('label');
    label.id = id;
    element.setAttribute('aria-labelledby', id);
    return id;
  }

  /**
   * Update ARIA live region
   */
  static updateLiveRegion(regionId: string, message: string, priority: 'polite' | 'assertive' = 'polite') {
    let region = document.getElementById(regionId);

    if (!region) {
      region = document.createElement('div');
      region.id = regionId;
      region.setAttribute('aria-live', priority);
      region.setAttribute('aria-atomic', 'true');
      region.setAttribute('class', 'sr-only');
      document.body.appendChild(region);
    }

    region.textContent = message;
  }

  /**
   * Set expanded state for collapsible elements
   */
  static setExpanded(trigger: HTMLElement, target: HTMLElement, expanded: boolean) {
    trigger.setAttribute('aria-expanded', expanded.toString());
    target.setAttribute('aria-hidden', (!expanded).toString());

    // Update tabindex for focusable elements inside
    const focusableElements = target.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;

    focusableElements.forEach(el => {
      el.tabIndex = expanded ? 0 : -1;
    });
  }
}

/**
 * Keyboard navigation utilities
 */
export class KeyboardNavigation {
  /**
   * Handle arrow key navigation in a list
   */
  static handleArrowKeys(
    event: KeyboardEvent,
    items: NodeListOf<HTMLElement> | HTMLElement[],
    currentIndex: number,
    options: {
      loop?: boolean;
      horizontal?: boolean;
      onSelect?: (index: number, element: HTMLElement) => void;
    } = {}
  ): number {
    const { loop = true, horizontal = false, onSelect } = options;
    const itemArray = Array.from(items);
    let newIndex = currentIndex;

    const nextKey = horizontal ? 'ArrowRight' : 'ArrowDown';
    const prevKey = horizontal ? 'ArrowLeft' : 'ArrowUp';

    switch (event.key) {
      case nextKey:
        newIndex = currentIndex + 1;
        if (newIndex >= itemArray.length) {
          newIndex = loop ? 0 : itemArray.length - 1;
        }
        break;

      case prevKey:
        newIndex = currentIndex - 1;
        if (newIndex < 0) {
          newIndex = loop ? itemArray.length - 1 : 0;
        }
        break;

      case 'Home':
        newIndex = 0;
        break;

      case 'End':
        newIndex = itemArray.length - 1;
        break;

      case 'Enter':
      case ' ':
        if (onSelect) {
          onSelect(currentIndex, itemArray[currentIndex]);
        }
        return currentIndex;

      default:
        return currentIndex;
    }

    event.preventDefault();
    itemArray[newIndex]?.focus();

    return newIndex;
  }

  /**
   * Create roving tabindex pattern
   */
  static createRovingTabindex(container: HTMLElement, selector: string = '[role="menuitem"], button, a') {
    const items = container.querySelectorAll(selector) as NodeListOf<HTMLElement>;
    let currentIndex = 0;

    // Set initial tabindex
    items.forEach((item, index) => {
      item.tabIndex = index === 0 ? 0 : -1;
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      currentIndex = this.handleArrowKeys(event, items, currentIndex, {
        onSelect: (index, element) => {
          element.click();
        }
      });

      // Update tabindex
      items.forEach((item, index) => {
        item.tabIndex = index === currentIndex ? 0 : -1;
      });
    };

    container.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }
}

/**
 * Screen reader utilities
 */
export class ScreenReaderUtils {
  /**
   * Create visually hidden but screen reader accessible element
   */
  static createScreenReaderOnly(text: string): HTMLElement {
    const element = document.createElement('span');
    element.textContent = text;
    element.className = 'sr-only';
    return element;
  }

  /**
   * Add loading announcement
   */
  static announceLoading(message: string = 'Loading, please wait') {
    AriaUtils.updateLiveRegion('loading-announcer', message, 'assertive');
  }

  /**
   * Clear loading announcement
   */
  static clearLoading() {
    AriaUtils.updateLiveRegion('loading-announcer', '');
  }

  /**
   * Announce form validation errors
   */
  static announceValidationError(fieldName: string, error: string) {
    const message = `${fieldName}: ${error}`;
    AriaUtils.updateLiveRegion('validation-announcer', message, 'assertive');
  }

  /**
   * Announce successful form submission
   */
  static announceSuccess(message: string) {
    AriaUtils.updateLiveRegion('success-announcer', message, 'polite');
  }
}

/**
 * Touch accessibility utilities
 */
export class TouchAccessibility {
  /**
   * Ensure minimum touch target size (44px)
   */
  static validateTouchTargets() {
    if (process.env.NODE_ENV === 'development') {
      const touchTargets = document.querySelectorAll('button, a, input[type="checkbox"], input[type="radio"]');

      touchTargets.forEach(target => {
        const rect = target.getBoundingClientRect();
        const minSize = 44;

        if (rect.width < minSize || rect.height < minSize) {
          console.warn(`Touch target too small:`, target, `${rect.width}x${rect.height}px`);
        }
      });
    }
  }

  /**
   * Add touch-friendly hover states
   */
  static addTouchHoverStates(element: HTMLElement) {
    let touchStarted = false;

    element.addEventListener('touchstart', () => {
      touchStarted = true;
      element.classList.add('touch-active');
    });

    element.addEventListener('touchend', () => {
      if (touchStarted) {
        setTimeout(() => {
          element.classList.remove('touch-active');
        }, 150);
      }
      touchStarted = false;
    });

    element.addEventListener('touchcancel', () => {
      element.classList.remove('touch-active');
      touchStarted = false;
    });
  }
}

/**
 * Reduced motion utilities
 */
export class MotionUtils {
  /**
   * Check if user prefers reduced motion
   */
  static prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * Conditionally apply animation based on motion preference
   */
  static respectMotionPreference<T>(animation: T, fallback: T): T {
    return this.prefersReducedMotion() ? fallback : animation;
  }

  /**
   * Set up motion preference listener
   */
  static onMotionPreferenceChange(callback: (prefersReduced: boolean) => void): () => void {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const handleChange = (e: MediaQueryListEvent) => {
      callback(e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }
}

/**
 * Initialize accessibility features
 */
export const initializeAccessibility = () => {
  // Log color validation in development
  logColorValidation();

  // Log design tokens validation in development
  import('./designTokens').then(({ logDesignTokensValidation }) => {
    logDesignTokensValidation();
  });

  // Validate touch targets in development
  if (process.env.NODE_ENV === 'development') {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', TouchAccessibility.validateTouchTargets);
    } else {
      TouchAccessibility.validateTouchTargets();
    }
  }

  // Add global keyboard navigation helpers
  document.addEventListener('keydown', (e) => {
    // Escape key should close modals/dropdowns
    if (e.key === 'Escape') {
      const openModal = document.querySelector('[role="dialog"][aria-hidden="false"]');
      if (openModal) {
        const closeButton = openModal.querySelector('[aria-label*="close"], [aria-label*="Close"]') as HTMLElement;
        closeButton?.click();
      }
    }
  });

  // Add skip link functionality
  const skipLink = document.querySelector('.skip-link') as HTMLElement;
  if (skipLink) {
    skipLink.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector('#main-content') as HTMLElement;
      target?.focus();
    });
  }
};

// Export all utilities
export {
  FocusManager,
  AriaUtils,
  KeyboardNavigation,
  ScreenReaderUtils,
  TouchAccessibility,
  MotionUtils
};