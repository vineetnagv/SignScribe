/**
 * Accessibility tests for key components
 * Tests WCAG 2.1 AA compliance using axe-core
 */

import React from 'react';
import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { testAccessibility, testFormAccessibility, testARIA } from '../utils/accessibility.test';
import { Login } from '../pages/Login';
import { SignUp } from '../pages/SignUp';
import { LanguageSelector } from './features/LanguageSelector';
import { AccessibilityPanel } from './features/AccessibilityPanel';
import { MobileNavigation } from './ui/MobileNavigation';
import { userReducer } from '../store/slices/userSlice';
import { settingsReducer } from '../store/slices/settingsSlice';
import { translationReducer } from '../store/slices/translationSlice';

// Create a test store
const createTestStore = () => {
  return configureStore({
    reducer: {
      user: userReducer,
      settings: settingsReducer,
      translation: translationReducer,
    },
    preloadedState: {
      user: {
        isAuthenticated: false,
        currentUser: null,
        isLoading: false,
        error: null,
      },
      settings: {
        fontSize: 'medium',
        highContrast: false,
        reducedMotion: false,
        voiceSettings: {
          voice: 'default',
          speed: 1,
          volume: 1,
        },
      },
      translation: {
        selectedLanguage: 'en',
        history: [],
        isLoading: false,
        error: null,
      },
    },
  });
};

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const store = createTestStore();
  return (
    <Provider store={store}>
      <BrowserRouter>
        {children}
      </BrowserRouter>
    </Provider>
  );
};

describe('Accessibility Tests', () => {
  describe('Authentication Forms', () => {
    test('Login form should be accessible', async () => {
      await testFormAccessibility(
        <TestWrapper>
          <Login />
        </TestWrapper>
      );
    });

    test('SignUp form should be accessible', async () => {
      await testFormAccessibility(
        <TestWrapper>
          <SignUp />
        </TestWrapper>
      );
    });
  });

  describe('Navigation Components', () => {
    test('LanguageSelector should be accessible', async () => {
      await testAccessibility(
        <TestWrapper>
          <LanguageSelector />
        </TestWrapper>
      );
    });

    test('MobileNavigation should be accessible', async () => {
      await testAccessibility(
        <TestWrapper>
          <MobileNavigation />
        </TestWrapper>
      );
    });
  });

  describe('Settings and Accessibility Panel', () => {
    test('AccessibilityPanel should be accessible when open', async () => {
      await testAccessibility(
        <TestWrapper>
          <AccessibilityPanel isOpen={true} onClose={() => {}} />
        </TestWrapper>
      );
    });

    test('AccessibilityPanel ARIA implementation', async () => {
      await testARIA(
        <TestWrapper>
          <AccessibilityPanel isOpen={true} onClose={() => {}} />
        </TestWrapper>
      );
    });
  });

  describe('Color Contrast', () => {
    test('Login page should have sufficient color contrast', async () => {
      const { container } = render(
        <TestWrapper>
          <Login />
        </TestWrapper>
      );

      const results = await axe(container, {
        rules: {
          'color-contrast': { enabled: true }
        }
      });

      expect(results).toHaveNoViolations();
    });

    test('SignUp page should have sufficient color contrast', async () => {
      const { container } = render(
        <TestWrapper>
          <SignUp />
        </TestWrapper>
      );

      const results = await axe(container, {
        rules: {
          'color-contrast': { enabled: true }
        }
      });

      expect(results).toHaveNoViolations();
    });
  });

  describe('Keyboard Navigation', () => {
    test('LanguageSelector should be keyboard navigable', async () => {
      const { container } = render(
        <TestWrapper>
          <LanguageSelector />
        </TestWrapper>
      );

      const results = await axe(container, {
        rules: {
          'focusable-element': { enabled: true },
          'tabindex': { enabled: true },
          'focusable-no-name': { enabled: true }
        }
      });

      expect(results).toHaveNoViolations();
    });

    test('MobileNavigation should be keyboard navigable', async () => {
      const { container } = render(
        <TestWrapper>
          <MobileNavigation />
        </TestWrapper>
      );

      const results = await axe(container, {
        rules: {
          'focusable-element': { enabled: true },
          'tabindex': { enabled: true },
          'focusable-no-name': { enabled: true }
        }
      });

      expect(results).toHaveNoViolations();
    });
  });

  describe('Screen Reader Support', () => {
    test('Forms should have proper labels and descriptions', async () => {
      const { container } = render(
        <TestWrapper>
          <Login />
        </TestWrapper>
      );

      const results = await axe(container, {
        rules: {
          'label': { enabled: true },
          'aria-input-field-name': { enabled: true },
          'form-field-multiple-labels': { enabled: true }
        }
      });

      expect(results).toHaveNoViolations();
    });

    test('Interactive elements should have accessible names', async () => {
      const { container } = render(
        <TestWrapper>
          <LanguageSelector />
        </TestWrapper>
      );

      const results = await axe(container, {
        rules: {
          'aria-command-name': { enabled: true },
          'button-name': { enabled: true },
          'link-name': { enabled: true }
        }
      });

      expect(results).toHaveNoViolations();
    });
  });

  describe('Mobile Accessibility', () => {
    test('Touch targets should meet minimum size requirements', async () => {
      const { container } = render(
        <TestWrapper>
          <MobileNavigation />
        </TestWrapper>
      );

      // Check for touch target size violations
      const results = await axe(container, {
        rules: {
          'target-size': { enabled: true }
        }
      });

      expect(results).toHaveNoViolations();
    });
  });

  describe('Error Handling', () => {
    test('Error messages should be accessible', async () => {
      const storeWithError = configureStore({
        reducer: {
          user: userReducer,
          settings: settingsReducer,
          translation: translationReducer,
        },
        preloadedState: {
          user: {
            isAuthenticated: false,
            currentUser: null,
            isLoading: false,
            error: 'Test error message',
          },
          settings: {
            fontSize: 'medium',
            highContrast: false,
            reducedMotion: false,
            voiceSettings: {
              voice: 'default',
              speed: 1,
              volume: 1,
            },
          },
          translation: {
            selectedLanguage: 'en',
            history: [],
            isLoading: false,
            error: null,
          },
        },
      });

      const { container } = render(
        <Provider store={storeWithError}>
          <BrowserRouter>
            <Login />
          </BrowserRouter>
        </Provider>
      );

      const results = await axe(container, {
        rules: {
          'aria-live': { enabled: true },
          'aria-valid-attr': { enabled: true }
        }
      });

      expect(results).toHaveNoViolations();
    });
  });
});