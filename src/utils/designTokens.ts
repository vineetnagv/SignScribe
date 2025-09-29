/**
 * Centralized design tokens validation and management
 * Ensures design consistency and accessibility compliance
 */

import { getContrastRatio, checkAACompliance } from './colorContrast';

// Color tokens with their corresponding background colors for contrast checking
export const colorTokens = {
  // Primary colors
  primary: '#3b82f6',          // Blue-500
  'primary-dark': '#1d4ed8',   // Blue-700
  'primary-light': '#93c5fd',  // Blue-300

  // Secondary colors
  secondary: '#8b5cf6',        // Violet-500
  'secondary-dark': '#7c3aed', // Violet-600
  'secondary-light': '#c4b5fd', // Violet-300

  // Accent colors
  accent: '#ec4899',           // Pink-500
  'accent-dark': '#db2777',    // Pink-600
  'accent-light': '#f9a8d4',   // Pink-300

  // Background colors
  background: '#ffffff',       // White
  'background-dark': '#111827', // Gray-900
  surface: '#f9fafb',          // Gray-50
  'surface-dark': '#1f2937',   // Gray-800

  // Text colors
  'text-primary': '#111827',   // Gray-900
  'text-primary-dark': '#f9fafb', // Gray-50
  'text-secondary': '#6b7280', // Gray-500
  'text-secondary-dark': '#d1d5db', // Gray-300

  // Border colors
  border: '#e5e7eb',           // Gray-200
  'border-dark': '#374151',    // Gray-700

  // Status colors
  success: '#10b981',          // Emerald-500
  warning: '#f59e0b',          // Amber-500
  error: '#ef4444',            // Red-500
  info: '#3b82f6',             // Blue-500

  // High contrast mode colors
  'high-contrast-primary': '#0000ff',
  'high-contrast-secondary': '#8000ff',
  'high-contrast-accent': '#ff0080',
  'high-contrast-background': '#ffffff',
  'high-contrast-background-dark': '#000000',
  'high-contrast-text': '#000000',
  'high-contrast-text-dark': '#ffffff',

  // Colorblind-friendly colors
  'colorblind-primary': '#d97706',   // Amber-600
  'colorblind-secondary': '#059669', // Emerald-600
  'colorblind-accent': '#7c3aed',    // Violet-600
} as const;

// Typography tokens
export const typographyTokens = {
  // Font families
  'font-primary': "'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif",
  'font-mono': "'SF Mono', ui-monospace, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace",

  // Font sizes
  'text-xs': '0.75rem',    // 12px
  'text-sm': '0.875rem',   // 14px
  'text-base': '1rem',     // 16px
  'text-lg': '1.125rem',   // 18px
  'text-xl': '1.25rem',    // 20px
  'text-2xl': '1.5rem',    // 24px
  'text-3xl': '1.875rem',  // 30px
  'text-4xl': '2.25rem',   // 36px

  // Line heights
  'leading-tight': '1.25',
  'leading-normal': '1.5',
  'leading-relaxed': '1.625',

  // Font weights
  'font-normal': '400',
  'font-medium': '500',
  'font-semibold': '600',
  'font-bold': '700',
} as const;

// Spacing tokens
export const spacingTokens = {
  '0': '0px',
  '1': '0.25rem',  // 4px
  '2': '0.5rem',   // 8px
  '3': '0.75rem',  // 12px
  '4': '1rem',     // 16px
  '5': '1.25rem',  // 20px
  '6': '1.5rem',   // 24px
  '8': '2rem',     // 32px
  '10': '2.5rem',  // 40px
  '12': '3rem',    // 48px
  '16': '4rem',    // 64px
  '20': '5rem',    // 80px
  '24': '6rem',    // 96px
  '32': '8rem',    // 128px
} as const;

// Border radius tokens
export const radiusTokens = {
  'none': '0px',
  'sm': '0.125rem',   // 2px
  'default': '0.25rem', // 4px
  'md': '0.375rem',   // 6px
  'lg': '0.5rem',     // 8px
  'xl': '0.75rem',    // 12px
  '2xl': '1rem',      // 16px
  'full': '9999px',
} as const;

// Breakpoint tokens
export const breakpointTokens = {
  'sm': '640px',
  'md': '768px',
  'lg': '1024px',
  'xl': '1280px',
  '2xl': '1536px',
} as const;

// Shadow tokens
export const shadowTokens = {
  'sm': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  'default': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  'md': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  'lg': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  'xl': '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  'none': '0 0 #0000',
} as const;

// Accessibility requirements
export const accessibilityRequirements = {
  // Minimum touch target size (WCAG 2.1 AA)
  minTouchTarget: 44, // pixels

  // Color contrast ratios (WCAG 2.1 AA)
  minContrastNormal: 4.5,
  minContrastLarge: 3.0,

  // Color contrast ratios (WCAG 2.1 AAA)
  minContrastNormalAAA: 7.0,
  minContrastLargeAAA: 4.5,

  // Focus indicator minimum size
  minFocusIndicator: 2, // pixels

  // Animation duration limits for reduced motion
  maxAnimationDuration: 0.01, // milliseconds for reduced motion
} as const;

// Color combinations that should be validated
export const colorCombinations = [
  // Light mode combinations
  { foreground: colorTokens['text-primary'], background: colorTokens.background, context: 'Light mode primary text' },
  { foreground: colorTokens['text-secondary'], background: colorTokens.background, context: 'Light mode secondary text' },
  { foreground: colorTokens.primary, background: colorTokens.background, context: 'Light mode primary on background' },
  { foreground: '#ffffff', background: colorTokens.primary, context: 'Primary button text' },
  { foreground: '#ffffff', background: colorTokens.secondary, context: 'Secondary button text' },
  { foreground: '#ffffff', background: colorTokens.accent, context: 'Accent button text' },

  // Dark mode combinations
  { foreground: colorTokens['text-primary-dark'], background: colorTokens['background-dark'], context: 'Dark mode primary text' },
  { foreground: colorTokens['text-secondary-dark'], background: colorTokens['background-dark'], context: 'Dark mode secondary text' },
  { foreground: colorTokens.primary, background: colorTokens['background-dark'], context: 'Dark mode primary on background' },
  { foreground: colorTokens['text-primary'], background: colorTokens.surface, context: 'Light mode text on surface' },
  { foreground: colorTokens['text-primary-dark'], background: colorTokens['surface-dark'], context: 'Dark mode text on surface' },

  // Status colors
  { foreground: '#ffffff', background: colorTokens.success, context: 'Success message text' },
  { foreground: '#ffffff', background: colorTokens.warning, context: 'Warning message text' },
  { foreground: '#ffffff', background: colorTokens.error, context: 'Error message text' },
  { foreground: '#ffffff', background: colorTokens.info, context: 'Info message text' },

  // High contrast mode
  { foreground: colorTokens['high-contrast-text'], background: colorTokens['high-contrast-background'], context: 'High contrast light mode' },
  { foreground: colorTokens['high-contrast-text-dark'], background: colorTokens['high-contrast-background-dark'], context: 'High contrast dark mode' },
] as const;

/**
 * Validate all color combinations for contrast compliance
 */
export const validateColorContrast = (): Array<{
  combination: typeof colorCombinations[number];
  ratio: number;
  passesAA: boolean;
  passesAAA: boolean;
}> => {
  return colorCombinations.map(combination => {
    const ratio = getContrastRatio(combination.foreground, combination.background);
    const { passesAA, passesAAA } = checkAACompliance(ratio);

    return {
      combination,
      ratio,
      passesAA,
      passesAAA,
    };
  });
};

/**
 * Validate font sizes for accessibility
 */
export const validateFontSizes = (): Array<{
  token: string;
  size: string;
  pixels: number;
  accessible: boolean;
  recommendation?: string;
}> => {
  const results = [];

  for (const [token, size] of Object.entries(typographyTokens)) {
    if (token.startsWith('text-')) {
      const pixels = parseFloat(size) * 16; // Convert rem to pixels (assuming 16px base)
      const accessible = pixels >= 12; // Minimum readable size

      let recommendation;
      if (pixels < 12) {
        recommendation = 'Consider using for decorative purposes only';
      } else if (pixels < 14) {
        recommendation = 'Use sparingly, ensure sufficient contrast';
      }

      results.push({
        token,
        size,
        pixels,
        accessible,
        recommendation,
      });
    }
  }

  return results;
};

/**
 * Validate spacing tokens for touch targets
 */
export const validateTouchTargets = (): Array<{
  token: string;
  size: string;
  pixels: number;
  meetsTouchTarget: boolean;
}> => {
  const results = [];

  for (const [token, size] of Object.entries(spacingTokens)) {
    const pixels = parseFloat(size) * 16; // Convert rem to pixels
    const meetsTouchTarget = pixels >= accessibilityRequirements.minTouchTarget;

    results.push({
      token,
      size,
      pixels,
      meetsTouchTarget,
    });
  }

  return results;
};

/**
 * Generate a comprehensive design tokens validation report
 */
export const generateValidationReport = () => {
  const colorResults = validateColorContrast();
  const fontResults = validateFontSizes();
  const touchResults = validateTouchTargets();

  const colorIssues = colorResults.filter(result => !result.passesAA);
  const fontIssues = fontResults.filter(result => !result.accessible);
  const touchIssues = touchResults.filter(result => !result.meetsTouchTarget);

  return {
    summary: {
      totalColorCombinations: colorResults.length,
      colorIssues: colorIssues.length,
      fontIssues: fontIssues.length,
      touchIssues: touchIssues.length,
      overallScore: Math.round(
        ((colorResults.length - colorIssues.length) / colorResults.length +
         (fontResults.length - fontIssues.length) / fontResults.length +
         (touchResults.length - touchIssues.length) / touchResults.length) / 3 * 100
      ),
    },
    details: {
      colorContrast: colorResults,
      fontSizes: fontResults,
      touchTargets: touchResults,
    },
    issues: {
      colors: colorIssues,
      fonts: fontIssues,
      touch: touchIssues,
    },
    recommendations: [
      ...colorIssues.map(issue => `Improve contrast for ${issue.combination.context}: ${issue.ratio.toFixed(2)} (needs 4.5+)`),
      ...fontIssues.map(issue => `Font size ${issue.token} (${issue.pixels}px) may be too small for accessibility`),
      ...touchIssues.map(issue => `Spacing ${issue.token} (${issue.pixels}px) is too small for touch targets (needs 44px+)`),
    ],
  };
};

/**
 * Log design tokens validation in development
 */
export const logDesignTokensValidation = () => {
  if (process.env.NODE_ENV === 'development') {
    const report = generateValidationReport();

    console.group('🎨 Design Tokens Validation Report');
    console.log('Overall Score:', `${report.summary.overallScore}%`);

    if (report.issues.colors.length > 0) {
      console.group('⚠️ Color Contrast Issues');
      report.issues.colors.forEach(issue => {
        console.warn(`${issue.combination.context}: ${issue.ratio.toFixed(2)} (needs 4.5+)`);
      });
      console.groupEnd();
    }

    if (report.issues.fonts.length > 0) {
      console.group('⚠️ Font Size Issues');
      report.issues.fonts.forEach(issue => {
        console.warn(`${issue.token}: ${issue.pixels}px may be too small`);
      });
      console.groupEnd();
    }

    if (report.issues.touch.length > 0) {
      console.group('⚠️ Touch Target Issues');
      report.issues.touch.forEach(issue => {
        console.warn(`${issue.token}: ${issue.pixels}px is too small for touch targets`);
      });
      console.groupEnd();
    }

    if (report.recommendations.length === 0) {
      console.log('✅ All design tokens meet accessibility requirements!');
    }

    console.groupEnd();
  }
};

// Export all tokens for use in components
export {
  colorTokens as colors,
  typographyTokens as typography,
  spacingTokens as spacing,
  radiusTokens as radius,
  breakpointTokens as breakpoints,
  shadowTokens as shadows,
  accessibilityRequirements,
};