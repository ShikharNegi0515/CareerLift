import { describe, it, expect } from 'vitest';
import {
  validateEmail,
  validatePhoneNumber,
  validateUrl,
  validatePassword,
} from './validation.util.js';

describe('Form Validation Utilities (Email, USA/Intl Phone, URL, Password)', () => {
  // ─── 1. EMAIL VALIDATION TESTS ─────────────────────────────────────────────
  describe('Email Field Validation (RFC & Format Rules)', () => {
    it('VAL-01: should accept valid emails', () => {
      expect(validateEmail('alex.doe@careerlift.io').isValid).toBe(true);
      expect(validateEmail('user+recruiting@subdomain.company.com').isValid).toBe(true);
      expect(validateEmail('sarah_connor123@gmail.com').isValid).toBe(true);
    });

    it('VAL-02: should reject emails missing "@" symbol', () => {
      const res = validateEmail('alexdoecareerlift.io');
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('"@"');
    });

    it('VAL-03: should reject emails with missing domain or TLD', () => {
      expect(validateEmail('user@').isValid).toBe(false);
      expect(validateEmail('user@domain').isValid).toBe(false);
      expect(validateEmail('user@domain.').isValid).toBe(false);
      expect(validateEmail('@domain.com').isValid).toBe(false);
    });

    it('VAL-04: should reject empty, whitespace, or null email', () => {
      expect(validateEmail('').isValid).toBe(false);
      expect(validateEmail('   ').isValid).toBe(false);
    });
  });

  // ─── 2. PHONE NUMBER VALIDATION TESTS (USA 10-Digit & Intl) ────────────────
  describe('Phone Number Validation (10-Digit USA and International E.164)', () => {
    it('VAL-05: should accept valid standard 10-digit US numbers', () => {
      // Formatted with hyphens
      const res1 = validatePhoneNumber('555-123-4567', true);
      expect(res1.isValid).toBe(true);
      expect(res1.digits).toBe('5551234567');

      // Formatted with parentheses
      const res2 = validatePhoneNumber('(555) 123-4567', true);
      expect(res2.isValid).toBe(true);
      expect(res2.digits).toBe('5551234567');

      // Pure 10 digits
      const res3 = validatePhoneNumber('4155552671', true);
      expect(res3.isValid).toBe(true);
      expect(res3.digits).toBe('4155552671');
    });

    it('VAL-06: should accept US numbers with +1 or 1 country prefix (11 digits)', () => {
      const res1 = validatePhoneNumber('+1 (555) 123-4567', true);
      expect(res1.isValid).toBe(true);
      expect(res1.digits).toBe('5551234567');

      const res2 = validatePhoneNumber('1-800-555-0199', true);
      expect(res2.isValid).toBe(true);
      expect(res2.digits).toBe('8005550199');
    });

    it('VAL-07: should reject US numbers with fewer or more than 10 digits', () => {
      // 9 digits (too short)
      const short = validatePhoneNumber('555-123-456', true);
      expect(short.isValid).toBe(false);
      expect(short.error).toContain('10 digits');

      // 12 digits (not a US number)
      const long = validatePhoneNumber('555-123-456789', true);
      expect(long.isValid).toBe(false);
      expect(long.error).toContain('10 digits');
    });

    it('VAL-08: should reject phone numbers with alphabetic or illegal characters', () => {
      const res = validatePhoneNumber('555-CALL-NOW', true);
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('invalid characters');
    });

    it('VAL-09: should accept international phone numbers in general mode', () => {
      // UK number (10 digits)
      expect(validatePhoneNumber('+44 20 7946 0958').isValid).toBe(true);
      // German number (11 digits)
      expect(validatePhoneNumber('+49 30 1234567').isValid).toBe(true);
      // Indian number (10 digits)
      expect(validatePhoneNumber('+91 98765 43210').isValid).toBe(true);
    });
  });

  // ─── 3. URL VALIDATION TESTS ───────────────────────────────────────────────
  describe('Company Website URL Validation', () => {
    it('VAL-10: should validate and normalize standard URLs', () => {
      const res1 = validateUrl('https://google.com');
      expect(res1.isValid).toBe(true);
      expect(res1.normalized).toBe('https://google.com');

      // Naked domain without protocol
      const res2 = validateUrl('stripe.com/careers');
      expect(res2.isValid).toBe(true);
      expect(res2.normalized).toBe('https://stripe.com/careers');
    });

    it('VAL-11: should reject malformed or nonsensical URLs', () => {
      expect(validateUrl('not a url').isValid).toBe(false);
      expect(validateUrl('http://').isValid).toBe(false);
      expect(validateUrl('company').isValid).toBe(false);
    });
  });

  // ─── 4. PASSWORD VALIDATION TESTS ──────────────────────────────────────────
  describe('Password Complexity Validation', () => {
    it('VAL-12: should accept passwords with 8 or more characters', () => {
      expect(validatePassword('SuperSecure123!').isValid).toBe(true);
      expect(validatePassword('12345678').isValid).toBe(true);
    });

    it('VAL-13: should reject passwords with fewer than 8 characters', () => {
      const res = validatePassword('short');
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('at least 8 characters');
    });

    it('VAL-14: should reject empty password', () => {
      expect(validatePassword('').isValid).toBe(false);
    });
  });
});

