/**
 * Validation Utility for Form Inputs across CareerLift
 * Handles RFC-compliant email, US & International phone numbers, URLs, and passwords.
 */

// RFC-compliant email regex
export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

/**
 * Validates whether an email is well-formed.
 */
export function validateEmail(email: string): { isValid: boolean; error?: string } {
  if (!email || !email.trim()) {
    return { isValid: false, error: 'Email address is required.' };
  }
  const clean = email.trim();
  if (!clean.includes('@')) {
    return { isValid: false, error: 'Email must contain an "@" symbol.' };
  }
  if (!EMAIL_REGEX.test(clean)) {
    return { isValid: false, error: 'Please enter a valid email address (e.g. name@domain.com).' };
  }
  return { isValid: true };
}

/**
 * Validates US & International phone numbers.
 * Supports standard 10-digit US numbers with optional +1 country code:
 * e.g., "555-123-4567", "(555) 123-4567", "+1 555 123 4567", "5551234567"
 */
export function validatePhoneNumber(phone: string, isUSOnly = false): { isValid: boolean; digits: string; error?: string } {
  if (!phone || !phone.trim()) {
    return { isValid: false, digits: '', error: 'Phone number is required.' };
  }

  const clean = phone.trim();

  // Check for illegal characters (only digits, +, -, (, ), spaces allowed)
  if (!/^[0-9+\s()\-]+$/.test(clean)) {
    return { isValid: false, digits: '', error: 'Phone number contains invalid characters. Only digits, +, -, and () are permitted.' };
  }

  // Extract pure digits
  const digits = clean.replace(/\D/g, '');

  if (isUSOnly) {
    // US numbers must be 10 digits (or 11 digits starting with 1)
    if (digits.length === 10) {
      return { isValid: true, digits };
    } else if (digits.length === 11 && digits.startsWith('1')) {
      return { isValid: true, digits: digits.slice(1) };
    } else {
      return {
        isValid: false,
        digits,
        error: 'USA phone number must have exactly 10 digits (e.g. 555-123-4567 or +1 555-123-4567).',
      };
    }
  }

  // International general: minimum 7 digits, maximum 15 digits (ITU-T E.164)
  if (digits.length < 7 || digits.length > 15) {
    return {
      isValid: false,
      digits,
      error: 'Phone number must have between 7 and 15 digits.',
    };
  }

  return { isValid: true, digits };
}

/**
 * Validates website URLs (http, https, or naked domain)
 */
export function validateUrl(url: string): { isValid: boolean; normalized?: string; error?: string } {
  if (!url || !url.trim()) {
    return { isValid: false, error: 'Website URL is required.' };
  }
  const clean = url.trim();
  const pattern = /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/i;
  if (!pattern.test(clean)) {
    return { isValid: false, error: 'Please enter a valid website URL (e.g. https://company.com).' };
  }
  const normalized = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
  return { isValid: true, normalized };
}

/**
 * Validates password strength (minimum 8 chars)
 */
export function validatePassword(password: string): { isValid: boolean; error?: string } {
  if (!password) {
    return { isValid: false, error: 'Password is required.' };
  }
  if (password.length < 8) {
    return { isValid: false, error: 'Password must be at least 8 characters long.' };
  }
  return { isValid: true };
}

