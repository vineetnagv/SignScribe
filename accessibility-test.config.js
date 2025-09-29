/**
 * Accessibility testing configuration
 * Configures axe-core rules and testing standards
 */

module.exports = {
  // WCAG 2.1 AA compliance rules
  rules: {
    // Color contrast
    'color-contrast': { enabled: true },
    'color-contrast-enhanced': { enabled: false }, // AAA level

    // Keyboard navigation
    'focusable-element': { enabled: true },
    'tabindex': { enabled: true },
    'focusable-no-name': { enabled: true },

    // ARIA implementation
    'aria-allowed-attr': { enabled: true },
    'aria-command-name': { enabled: true },
    'aria-hidden-body': { enabled: true },
    'aria-hidden-focus': { enabled: true },
    'aria-input-field-name': { enabled: true },
    'aria-label': { enabled: true },
    'aria-labelledby': { enabled: true },
    'aria-required-attr': { enabled: true },
    'aria-roles': { enabled: true },
    'aria-valid-attr': { enabled: true },
    'aria-valid-attr-value': { enabled: true },

    // Form accessibility
    'label': { enabled: true },
    'form-field-multiple-labels': { enabled: true },

    // Image accessibility
    'image-alt': { enabled: true },
    'image-redundant-alt': { enabled: true },

    // Headings and structure
    'heading-order': { enabled: true },
    'bypass': { enabled: true },

    // Interactive elements
    'button-name': { enabled: true },
    'link-name': { enabled: true },
    'link-in-text-block': { enabled: true },

    // Mobile accessibility
    'target-size': { enabled: true },

    // Timing and motion
    'meta-refresh': { enabled: true },

    // Language and region
    'html-has-lang': { enabled: true },
    'html-lang-valid': { enabled: true },

    // Tables
    'table-fake-caption': { enabled: true },
    'td-headers-attr': { enabled: true },
    'th-has-data-cells': { enabled: true },

    // Lists
    'list': { enabled: true },
    'listitem': { enabled: true },

    // Document structure
    'document-title': { enabled: true },
    'duplicate-id': { enabled: true },
    'duplicate-id-active': { enabled: true },
    'duplicate-id-aria': { enabled: true },

    // Audio and video
    'audio-caption': { enabled: true },
    'video-caption': { enabled: true },

    // Landmarks
    'landmark-one-main': { enabled: true },
    'landmark-complementary-is-top-level': { enabled: true },
    'landmark-main-is-top-level': { enabled: true },
    'landmark-no-duplicate-banner': { enabled: true },
    'landmark-no-duplicate-contentinfo': { enabled: true },
    'landmark-unique': { enabled: true },

    // Page structure
    'page-has-heading-one': { enabled: true },
    'region': { enabled: true },
    'skip-link': { enabled: true },

    // Input types
    'input-button-name': { enabled: true },
    'input-image-alt': { enabled: true },

    // Definition lists
    'definition-list': { enabled: true },
    'dlitem': { enabled: true },

    // Object and embed
    'object-alt': { enabled: true },
    'embed-has-alt': { enabled: true },

    // Frames
    'frame-title': { enabled: true },
    'frame-title-unique': { enabled: true },

    // Meta elements
    'meta-viewport': { enabled: true },
    'meta-viewport-large': { enabled: true },

    // Scrollable region
    'scrollable-region-focusable': { enabled: true },

    // Server side image maps
    'server-side-image-map': { enabled: true },

    // Summary element
    'summary-name': { enabled: true },

    // SVG accessibility
    'svg-img-alt': { enabled: true },

    // Nested interactive elements
    'nested-interactive': { enabled: true },

    // No autoplay audio
    'no-autoplay-audio': { enabled: true },

    // Role attribute
    'role-img-alt': { enabled: true },

    // Marquee
    'marquee': { enabled: true },

    // Blink
    'blink': { enabled: true },
  },

  // Tags for WCAG 2.1 AA compliance
  tags: ['wcag2a', 'wcag2aa', 'wcag21aa'],

  // Disable certain rules that may not apply to our use case
  disableRules: [
    // We handle these manually
    'landmark-banner-is-top-level',
    'landmark-contentinfo-is-top-level',

    // May conflict with modern React patterns
    'region',
  ],

  // Configure specific rule options
  ruleOptions: {
    'color-contrast': {
      // Allow exceptions for disabled elements
      ignorePseudo: true,
      ignoreUi: false,
    },
    'target-size': {
      // 44x44 minimum for touch targets
      minSize: 44,
    },
  },

  // Test configuration
  testConfig: {
    // Timeout for async tests
    timeout: 10000,

    // Retry failed tests
    retries: 2,

    // Include viewport sizes for responsive testing
    viewports: [
      { width: 320, height: 568 }, // Mobile
      { width: 768, height: 1024 }, // Tablet
      { width: 1024, height: 768 }, // Desktop
      { width: 1920, height: 1080 }, // Large desktop
    ],
  },
};