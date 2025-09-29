/**
 * Type definitions for jest-axe
 */

declare namespace jest {
  interface Matchers<R> {
    toHaveNoViolations(): R;
  }
}