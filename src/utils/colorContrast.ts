/**
 * Color contrast utilities for WCAG 2.1 AA compliance
 * Ensures all color combinations meet accessibility standards
 */

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

/**
 * Validate hex color format
 */
const isValidHexColor = (hex: string): boolean => {
  return /^#?([a-f\d]{3}|[a-f\d]{6})$/i.test(hex);
};

/**
 * Normalize hex color to 6-digit format
 */
const normalizeHex = (hex: string): string => {
  // Remove # if present
  hex = hex.replace('#', '');

  // Convert 3-digit hex to 6-digit
  if (hex.length === 3) {
    hex = hex.split('').map(char => char + char).join('');
  }

  return '#' + hex.toLowerCase();
};

/**
 * Convert hex color to RGB with comprehensive error handling
 */
export const hexToRgb = (hex: string): RGB | null => {
  try {
    if (!hex || typeof hex !== 'string') {
      if (process.env.NODE_ENV === 'development') {
        console.warn(`Invalid hex color input: ${hex}`);
      }
      return null;
    }

    if (!isValidHexColor(hex)) {
      if (process.env.NODE_ENV === 'development') {
        console.warn(`Invalid hex color format: ${hex}. Expected format: #RGB or #RRGGBB`);
      }
      return null;
    }

    const normalizedHex = normalizeHex(hex);
    const result = /^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(normalizedHex);

    if (!result) {
      if (process.env.NODE_ENV === 'development') {
        console.warn(`Failed to parse hex color: ${hex}`);
      }
      return null;
    }

    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);

    // Validate RGB values are in valid range
    if (isNaN(r) || isNaN(g) || isNaN(b) || r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255) {
      if (process.env.NODE_ENV === 'development') {
        console.warn(`Invalid RGB values calculated from hex: ${hex} -> r:${r}, g:${g}, b:${b}`);
      }
      return null;
    }

    return { r, g, b };
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error(`Error parsing hex color ${hex}:`, error);
    }
    return null;
  }
};

/**
 * Convert RGB to HSL
 */
export const rgbToHsl = (r: number, g: number, b: number): HSL => {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h: number, s: number;
  const l = (max + min) / 2;

  if (max === min) {
    h = s = 0; // achromatic
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
      default: h = 0;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
};

/**
 * Calculate relative luminance according to WCAG formula
 */
export const getRelativeLuminance = (rgb: RGB): number => {
  const { r, g, b } = rgb;

  const sR = r / 255;
  const sG = g / 255;
  const sB = b / 255;

  const rLum = sR <= 0.03928 ? sR / 12.92 : Math.pow((sR + 0.055) / 1.055, 2.4);
  const gLum = sG <= 0.03928 ? sG / 12.92 : Math.pow((sG + 0.055) / 1.055, 2.4);
  const bLum = sB <= 0.03928 ? sB / 12.92 : Math.pow((sB + 0.055) / 1.055, 2.4);

  return 0.2126 * rLum + 0.7152 * gLum + 0.0722 * bLum;
};

/**
 * Calculate contrast ratio between two colors
 */
export const getContrastRatio = (color1: string, color2: string): number => {
  try {
    const rgb1 = hexToRgb(color1);
    const rgb2 = hexToRgb(color2);

    if (!rgb1 || !rgb2) {
      throw new Error(`Invalid color format. Please use hex format (#RGB or #RRGGBB). Colors provided: "${color1}", "${color2}"`);
    }

    const lum1 = getRelativeLuminance(rgb1);
    const lum2 = getRelativeLuminance(rgb2);

    // Validate luminance values
    if (isNaN(lum1) || isNaN(lum2) || lum1 < 0 || lum2 < 0) {
      throw new Error(`Invalid luminance values calculated: lum1=${lum1}, lum2=${lum2}`);
    }

    const lighter = Math.max(lum1, lum2);
    const darker = Math.min(lum1, lum2);

    const ratio = (lighter + 0.05) / (darker + 0.05);

    // Validate the final ratio
    if (isNaN(ratio) || ratio < 1) {
      throw new Error(`Invalid contrast ratio calculated: ${ratio}`);
    }

    return ratio;
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error(`Error calculating contrast ratio for colors "${color1}" and "${color2}":`, error);
    }
    throw error;
  }
};

/**
 * Check if color combination meets WCAG AA standard (4.5:1)
 */
export const meetsWCAGAA = (foreground: string, background: string): boolean => {
  try {
    const ratio = getContrastRatio(foreground, background);
    return ratio >= 4.5;
  } catch {
    return false;
  }
};

/**
 * Check if color combination meets WCAG AAA standard (7:1)
 */
export const meetsWCAGAAA = (foreground: string, background: string): boolean => {
  try {
    const ratio = getContrastRatio(foreground, background);
    return ratio >= 7;
  } catch {
    return false;
  }
};

/**
 * Check if color combination meets WCAG AA standard for large text (3:1)
 */
export const meetsWCAGAALarge = (foreground: string, background: string): boolean => {
  try {
    const ratio = getContrastRatio(foreground, background);
    return ratio >= 3;
  } catch {
    return false;
  }
};

/**
 * Get accessible color suggestions
 */
export const getAccessibleColorSuggestion = (
  baseColor: string,
  targetBackground: string,
  level: 'AA' | 'AAA' | 'AA-large' = 'AA'
): string | null => {
  const baseRgb = hexToRgb(baseColor);
  const bgRgb = hexToRgb(targetBackground);

  if (!baseRgb || !bgRgb) return null;

  const targetRatio = level === 'AAA' ? 7 : level === 'AA-large' ? 3 : 4.5;
  const bgLuminance = getRelativeLuminance(bgRgb);

  // Try making the color darker first
  for (let factor = 0.9; factor >= 0.1; factor -= 0.1) {
    const adjustedColor = `#${Math.round(baseRgb.r * factor).toString(16).padStart(2, '0')}${Math.round(baseRgb.g * factor).toString(16).padStart(2, '0')}${Math.round(baseRgb.b * factor).toString(16).padStart(2, '0')}`;

    if (getContrastRatio(adjustedColor, targetBackground) >= targetRatio) {
      return adjustedColor;
    }
  }

  // Try making the color lighter
  for (let factor = 1.1; factor <= 2; factor += 0.1) {
    const adjustedR = Math.min(255, Math.round(baseRgb.r * factor));
    const adjustedG = Math.min(255, Math.round(baseRgb.g * factor));
    const adjustedB = Math.min(255, Math.round(baseRgb.b * factor));

    const adjustedColor = `#${adjustedR.toString(16).padStart(2, '0')}${adjustedG.toString(16).padStart(2, '0')}${adjustedB.toString(16).padStart(2, '0')}`;

    if (getContrastRatio(adjustedColor, targetBackground) >= targetRatio) {
      return adjustedColor;
    }
  }

  return null;
};

/**
 * Validate design system colors
 */
export const validateDesignSystemColors = () => {
  const colorCombinations = [
    // Primary colors on light backgrounds
    { fg: '#3b82f6', bg: '#ffffff', name: 'Primary on White' },
    { fg: '#1e40af', bg: '#f8fafc', name: 'Primary Dark on Gray 50' },

    // Text colors
    { fg: '#111827', bg: '#ffffff', name: 'Gray 900 on White' },
    { fg: '#374151', bg: '#ffffff', name: 'Gray 700 on White' },
    { fg: '#6b7280', bg: '#ffffff', name: 'Gray 500 on White' },

    // Dark mode combinations
    { fg: '#ffffff', bg: '#111827', name: 'White on Gray 900' },
    { fg: '#f9fafb', bg: '#1f2937', name: 'Gray 50 on Gray 800' },

    // Status colors
    { fg: '#dc2626', bg: '#ffffff', name: 'Red 600 on White' },
    { fg: '#059669', bg: '#ffffff', name: 'Green 600 on White' },
    { fg: '#d97706', bg: '#ffffff', name: 'Amber 600 on White' },
  ];

  const results = colorCombinations.map(({ fg, bg, name }) => {
    const ratio = getContrastRatio(fg, bg);
    const passesAA = ratio >= 4.5;
    const passesAAA = ratio >= 7;

    return {
      name,
      foreground: fg,
      background: bg,
      ratio: Math.round(ratio * 100) / 100,
      passesAA,
      passesAAA,
      recommendation: !passesAA ? getAccessibleColorSuggestion(fg, bg) : null
    };
  });

  return results;
};

/**
 * Development helper to log color validation results
 */
export const logColorValidation = () => {
  if (process.env.NODE_ENV === 'development') {
    const results = validateDesignSystemColors();

    console.group('🎨 Color Contrast Validation');
    results.forEach(result => {
      const status = result.passesAAA ? '✅ AAA' : result.passesAA ? '✅ AA' : '❌ FAIL';
      console.log(`${status} ${result.name}: ${result.ratio}:1`);

      if (result.recommendation) {
        console.log(`  💡 Suggested fix: ${result.recommendation}`);
      }
    });
    console.groupEnd();
  }
};

/**
 * Runtime color contrast checker for dynamic colors
 */
export const checkColorContrast = (
  foreground: string,
  background: string,
  level: 'AA' | 'AAA' | 'AA-large' = 'AA'
): {
  passes: boolean;
  ratio: number;
  suggestion?: string;
  error?: string;
} => {
  try {
    const ratio = getContrastRatio(foreground, background);
    const targetRatio = level === 'AAA' ? 7 : level === 'AA-large' ? 3 : 4.5;
    const passes = ratio >= targetRatio;

    return {
      passes,
      ratio: Math.round(ratio * 100) / 100,
      suggestion: !passes ? getAccessibleColorSuggestion(foreground, background, level) : undefined
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error calculating color contrast';

    if (process.env.NODE_ENV === 'development') {
      console.error(`Error in checkColorContrast for colors "${foreground}" and "${background}":`, error);
    }

    return {
      passes: false,
      ratio: 1,
      error: errorMessage,
      suggestion: undefined
    };
  }
};