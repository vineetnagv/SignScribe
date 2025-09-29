/**
 * Accessibility testing utilities using jest-axe
 * Provides automated accessibility testing for components
 */

import { axe, toHaveNoViolations } from 'jest-axe';
import { render } from '@testing-library/react';
import { ReactElement } from 'react';

// Extend Jest matchers
expect.extend(toHaveNoViolations);

/**
 * Test a component for accessibility violations
 */
export const testAccessibility = async (component: ReactElement) => {
  const { container } = render(component);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
  return results;
};

/**
 * Test a component with specific axe rules
 */
export const testAccessibilityWithRules = async (
  component: ReactElement,
  rules: string[]
) => {
  const { container } = render(component);
  const results = await axe(container, {
    rules: rules.reduce((acc, rule) => {
      acc[rule] = { enabled: true };
      return acc;
    }, {} as Record<string, { enabled: boolean }>)
  });
  expect(results).toHaveNoViolations();
  return results;
};

/**
 * Test color contrast specifically
 */
export const testColorContrast = async (component: ReactElement) => {
  return testAccessibilityWithRules(component, ['color-contrast']);
};

/**
 * Test keyboard navigation
 */
export const testKeyboardNavigation = async (component: ReactElement) => {
  return testAccessibilityWithRules(component, [
    'focusable-element',
    'tabindex',
    'focusable-no-name'
  ]);
};

/**
 * Test ARIA implementation
 */
export const testARIA = async (component: ReactElement) => {
  return testAccessibilityWithRules(component, [
    'aria-allowed-attr',
    'aria-command-name',
    'aria-hidden-body',
    'aria-hidden-focus',
    'aria-input-field-name',
    'aria-label',
    'aria-labelledby',
    'aria-required-attr',
    'aria-roles',
    'aria-valid-attr',
    'aria-valid-attr-value'
  ]);
};

/**
 * Test form accessibility
 */
export const testFormAccessibility = async (component: ReactElement) => {
  return testAccessibilityWithRules(component, [
    'label',
    'form-field-multiple-labels',
    'aria-input-field-name',
    'aria-required-attr'
  ]);
};

/**
 * Comprehensive accessibility test suite
 */
export const runAccessibilityTestSuite = async (component: ReactElement) => {
  const results = {
    general: await testAccessibility(component),
    colorContrast: await testColorContrast(component),
    keyboard: await testKeyboardNavigation(component),
    aria: await testARIA(component),
  };

  return results;
};