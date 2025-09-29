// Input validation and sanitization utilities
import validator from 'validator';

/**
 * Sanitizes a string by removing potentially harmful characters
 */
export const sanitizeString = (input: string): string => {
  if (!input || typeof input !== 'string') return '';

  return input
    .trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/javascript:/gi, '') // Remove javascript: protocols
    .replace(/on\w+\s*=/gi, '') // Remove event handlers like onclick=
    .replace(/[<>]/g, '') // Remove < and > characters
    .slice(0, 1000); // Limit length to prevent DoS
};

/**
 * Comprehensive email validation with security enhancements using validator library
 */
export const isValidEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') {
    return false;
  }

  // Basic sanitization and length checks
  const trimmedEmail = email.trim();
  if (trimmedEmail.length < 3 || trimmedEmail.length > 254) { // RFC 5321 limit
    return false;
  }

  // Use validator library for robust email validation with IDN support
  if (!validator.isEmail(trimmedEmail, {
    allow_utf8_local_part: false, // Disable UTF-8 in local part for security
    require_tld: true, // Require top-level domain
    ignore_max_length: false, // Enforce RFC length limits
    allow_ip_domain: false, // Disallow IP addresses as domains
    domain_specific_validation: true, // Enable additional domain validation
    blacklisted_chars: '', // No additional blacklisted characters beyond defaults
    host_blacklist: [] // No specific host blacklist
  })) {
    return false;
  }

  const [localPart, domain] = trimmedEmail.split('@');

  // Check local part length (before @) - RFC 5321 limit
  if (localPart.length > 64) {
    return false;
  }

  // Additional security checks for malicious patterns
  const maliciousPatterns = [
    /javascript:/i,
    /data:/i,
    /vbscript:/i,
    /on\w+\s*=/i,    // event handlers
    /<script/i,
    /<\/script>/i,
    /\.\./,          // path traversal
    /[\x00-\x1f\x7f-\x9f]/, // control characters
  ];

  for (const pattern of maliciousPatterns) {
    if (pattern.test(trimmedEmail)) {
      return false;
    }
  }

  // Check for excessive subdomain levels (potential DNS manipulation)
  if (domain && domain.split('.').length > 5) {
    return false;
  }

  // Validate domain with IDN support using validator
  if (!validator.isFQDN(domain, {
    require_tld: true,
    allow_underscores: false,
    allow_trailing_dot: false,
    allow_numeric_tld: false
  })) {
    return false;
  }

  return true;
};

/**
 * Validates password strength
 */
export const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!password || typeof password !== 'string') {
    errors.push('Password is required');
    return { isValid: false, errors };
  }

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  if (password.length > 128) {
    errors.push('Password must be less than 128 characters');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return { isValid: errors.length === 0, errors };
};

/**
 * Validates name fields
 */
export const isValidName = (name: string): boolean => {
  if (!name || typeof name !== 'string') return false;

  const trimmed = name.trim();
  return trimmed.length >= 1 &&
         trimmed.length <= 100 &&
         /^[a-zA-Z\s'-]+$/.test(trimmed); // Only letters, spaces, hyphens, apostrophes
};

/**
 * Validates room ID format for video chat
 */
export const isValidRoomId = (roomId: string): boolean => {
  if (!roomId || typeof roomId !== 'string') return false;

  const trimmed = roomId.trim();
  return trimmed.length >= 3 &&
         trimmed.length <= 20 &&
         /^[a-zA-Z0-9-_]+$/.test(trimmed); // Only alphanumeric, hyphens, underscores
};

/**
 * Sanitizes chat message content
 */
export const sanitizeChatMessage = (message: string): string => {
  if (!message || typeof message !== 'string') return '';

  return message
    .trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/javascript:/gi, '') // Remove javascript: protocols
    .replace(/[<>]/g, '') // Remove < and > characters
    .slice(0, 500); // Limit message length
};

/**
 * Validates and sanitizes user preferences
 */
export const validateUserPreferences = (preferences: any): boolean => {
  if (!preferences || typeof preferences !== 'object') return false;

  // Validate font size
  if (preferences.fontSize && !['small', 'medium', 'large'].includes(preferences.fontSize)) {
    return false;
  }

  // Validate theme
  if (preferences.theme && !['light', 'dark', 'auto'].includes(preferences.theme)) {
    return false;
  }

  // Validate language codes (basic check)
  if (preferences.preferredLanguage && !/^[a-z]{2}(-[A-Z]{2})?$/.test(preferences.preferredLanguage)) {
    return false;
  }

  return true;
};

/**
 * In-memory rate limiting storage as fallback
 */
const inMemoryStorage = new Map<string, { count: number; timestamp: number }>();

/**
 * Clean expired entries from in-memory storage
 */
const cleanupExpiredEntries = (windowMs: number) => {
  const now = Date.now();
  const cutoff = now - windowMs * 2; // Keep buffer for potential issues

  for (const [key, value] of inMemoryStorage.entries()) {
    if (value.timestamp < cutoff) {
      inMemoryStorage.delete(key);
    }
  }
};

/**
 * Robust rate limiting with multiple storage fallbacks
 * WARNING: This is client-side only and can be bypassed.
 * In production, implement server-side rate limiting with Redis or similar.
 */
export const checkRateLimit = (key: string, maxRequests: number = 5, windowMs: number = 60000): boolean => {
  const now = Date.now();
  const windowKey = `${key}-${Math.floor(now / windowMs)}`;

  // Clean up expired entries periodically
  if (Math.random() < 0.1) { // 10% chance on each call
    cleanupExpiredEntries(windowMs);
  }

  // Try sessionStorage first
  try {
    const attempts = parseInt(sessionStorage.getItem(windowKey) || '0');
    if (attempts >= maxRequests) {
      return false; // Rate limit exceeded
    }

    sessionStorage.setItem(windowKey, (attempts + 1).toString());
    return true; // Request allowed
  } catch (sessionStorageError) {
    // SessionStorage failed (private browsing, quota exceeded, etc.)
    if (process.env.NODE_ENV === 'development') {
      console.warn('SessionStorage rate limiting failed, falling back to localStorage:', sessionStorageError);
    }

    // Try localStorage as fallback
    try {
      const attempts = parseInt(localStorage.getItem(windowKey) || '0');
      if (attempts >= maxRequests) {
        return false; // Rate limit exceeded
      }

      localStorage.setItem(windowKey, (attempts + 1).toString());
      return true; // Request allowed
    } catch (localStorageError) {
      // localStorage also failed, use in-memory storage
      if (process.env.NODE_ENV === 'development') {
        console.warn('LocalStorage rate limiting failed, falling back to memory storage:', localStorageError);
      }

      const entry = inMemoryStorage.get(windowKey);
      const attempts = entry ? entry.count : 0;

      if (attempts >= maxRequests) {
        return false; // Rate limit exceeded
      }

      inMemoryStorage.set(windowKey, { count: attempts + 1, timestamp: now });
      return true; // Request allowed
    }
  }
};

/**
 * Validates file uploads (for video upload)
 */
export const validateVideoFile = (file: File): { isValid: boolean; error?: string } => {
  // Check file size (max 100MB)
  if (file.size > 100 * 1024 * 1024) {
    return { isValid: false, error: 'File size must be less than 100MB' };
  }

  // Check file type
  const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
  if (!allowedTypes.includes(file.type)) {
    return { isValid: false, error: 'Only MP4, WebM, OGG, and QuickTime video files are allowed' };
  }

  // Check filename for suspicious patterns
  if (/[<>:"/\\|?*]/.test(file.name)) {
    return { isValid: false, error: 'Invalid characters in filename' };
  }

  return { isValid: true };
};