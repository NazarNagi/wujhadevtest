/**
 * ============================================================================
 * UTILITY FUNCTIONS TEST SUITE
 * ============================================================================
 * 
 * This test suite covers all utility functions used in the WujhaTrip platform.
 * 
 * CATEGORIES:
 * 1. Generator Utilities - ID, token, reference number generation
 * 2. Password Utilities - Secure hashing and verification with bcrypt
 * 3. Validator Utilities - Input validation functions
 * 4. Formatter Utilities - Display formatting functions
 * 
 * SECURITY NOTES:
 * - Passwords are hashed using bcrypt with 10 salt rounds
 * - Password validation requires: 8+ chars, uppercase, lowercase, number
 * - Card number validation uses Luhn algorithm
 * 
 * ============================================================================
 */

import {
  generateId,
  generateBookingReference,
  generateInvoiceNumber,
  generateTicketNumber,
  generateTransactionId,
  generateToken,
  hashPassword,
  verifyPassword,
} from '../../src/utils/generators';

import {
  isValidEmail,
  isValidPhone,
  isValidPassword,
  isValidRating,
  isValidUUID,
  isFutureDate,
  isPositiveNumber,
  isNonEmptyString,
  isValidCardNumber,
  isValidCVV,
} from '../../src/utils/validators';

import {
  formatPrice,
  formatDate,
  formatDuration,
  truncateText,
  capitalizeWords,
  getInitials,
  maskCardNumber,
} from '../../src/utils/formatters';

import { Currency } from '../../src/types/enums';

/**
 * ============================================================================
 * GENERATOR UTILITIES TESTS
 * ============================================================================
 */
describe('Generator Utilities', () => {
  /**
   * UUID Generation
   * Uses uuid v4 for unique identifiers
   */
  describe('generateId', () => {
    it('should generate a valid UUID v4 format', () => {
      const id = generateId();
      expect(isValidUUID(id)).toBe(true);
    });

    it('should generate unique IDs across multiple calls', () => {
      const ids = new Set<string>();
      const count = 100;

      for (let i = 0; i < count; i++) {
        ids.add(generateId());
      }

      expect(ids.size).toBe(count);
    });

    it('should match UUID v4 format pattern', () => {
      const id = generateId();
      // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
      const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      expect(id).toMatch(uuidPattern);
    });
  });

  /**
   * Booking Reference Generation
   * Format: WJ-YYYY-XXXXXX (e.g., WJ-2024-A1B2C3)
   */
  describe('generateBookingReference', () => {
    it('should generate reference in WJ-YYYY-XXXXXX format', () => {
      const reference = generateBookingReference();
      const year = new Date().getFullYear();

      expect(reference).toMatch(new RegExp(`^WJ-${year}-[A-HJ-NP-Z2-9]{6}$`));
    });

    it('should not include ambiguous characters (0, O, 1, I)', () => {
      // Note: L is intentionally included in the charset
      // Only 0, O, 1, I are excluded as they look similar to other characters
      const references = Array.from({ length: 50 }, () => generateBookingReference());
      const randomParts = references.map(r => r.split('-')[2]);

      randomParts.forEach(part => {
        expect(part).not.toMatch(/[0OoIi1]/);
      });
    });

    it('should generate unique references', () => {
      const references = new Set<string>();
      for (let i = 0; i < 50; i++) {
        references.add(generateBookingReference());
      }
      expect(references.size).toBe(50);
    });
  });

  /**
   * Invoice Number Generation
   * Format: INV-YYYYMMDD-XXXXX
   */
  describe('generateInvoiceNumber', () => {
    it('should generate invoice number in correct format', () => {
      const invoiceNumber = generateInvoiceNumber();
      expect(invoiceNumber).toMatch(/^INV-\d{8}-\d{5}$/);
    });

    it('should include current date in invoice number', () => {
      const invoiceNumber = generateInvoiceNumber();
      const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      expect(invoiceNumber).toContain(today);
    });
  });

  /**
   * Ticket Number Generation
   * Format: TKT-XXXXXX-XXXX
   */
  describe('generateTicketNumber', () => {
    it('should generate ticket number in correct format', () => {
      const ticketNumber = generateTicketNumber();
      expect(ticketNumber).toMatch(/^TKT-[A-Z0-9]{6}-[A-Z0-9]{4}$/);
    });
  });

  /**
   * Transaction ID Generation
   * Format: TXN-XXXXXXXXXX (hex characters)
   */
  describe('generateTransactionId', () => {
    it('should generate transaction ID in correct format', () => {
      const transactionId = generateTransactionId();
      expect(transactionId).toMatch(/^TXN-[A-F0-9]{10}$/);
    });
  });

  /**
   * Token Generation
   * 64-character alphanumeric token for password reset, email verification
   */
  describe('generateToken', () => {
    it('should generate a 64-character token', () => {
      const token = generateToken();
      expect(token.length).toBe(64);
    });

    it('should only contain alphanumeric characters', () => {
      const token = generateToken();
      expect(token).toMatch(/^[A-Za-z0-9]{64}$/);
    });

    it('should generate unique tokens', () => {
      const tokens = new Set<string>();
      for (let i = 0; i < 20; i++) {
        tokens.add(generateToken());
      }
      expect(tokens.size).toBe(20);
    });
  });

  /**
   * Password Hashing and Verification
   * Uses bcrypt with 10 salt rounds for secure password storage
   */
  describe('hashPassword and verifyPassword', () => {
    it('should hash password using bcrypt (starts with $2b$)', () => {
      const hash = hashPassword('TestPassword123');

      // Bcrypt hashes start with $2b$ (or $2a$) and are 60 characters
      expect(hash).toMatch(/^\$2[ab]\$\d{2}\$.{53}$/);
      expect(hash.length).toBe(60);
    });

    it('should generate different hashes for the same password', () => {
      const hash1 = hashPassword('TestPassword123');
      const hash2 = hashPassword('TestPassword123');

      // Due to random salt, hashes should be different
      expect(hash1).not.toBe(hash2);
    });

    it('should verify correct password against hash', () => {
      const password = 'TestPassword123';
      const hash = hashPassword(password);

      expect(verifyPassword(password, hash)).toBe(true);
    });

    it('should reject incorrect password', () => {
      const hash = hashPassword('TestPassword123');

      expect(verifyPassword('WrongPassword', hash)).toBe(false);
      expect(verifyPassword('testpassword123', hash)).toBe(false);
      expect(verifyPassword('TestPassword12', hash)).toBe(false);
    });

    it('should handle special characters in passwords', () => {
      const specialPasswords = [
        'P@ssw0rd!',
        'Test#123$',
        'Secure&Pass%',
        'Pass-Word_123',
      ];

      specialPasswords.forEach(password => {
        const hash = hashPassword(password);
        expect(verifyPassword(password, hash)).toBe(true);
      });
    });
  });
});

/**
 * ============================================================================
 * VALIDATOR UTILITIES TESTS
 * ============================================================================
 */
describe('Validator Utilities', () => {
  /**
   * Email Validation
   */
  describe('isValidEmail', () => {
    const validEmails = [
      'test@example.com',
      'user.name@domain.co',
      'user+tag@example.org',
      'user123@sub.domain.com',
    ];

    const invalidEmails = [
      'invalid',
      'invalid@',
      '@domain.com',
      'user@',
      'user@.com',
      'user@@domain.com',
      '',
    ];

    it.each(validEmails)('should accept valid email: %s', (email) => {
      expect(isValidEmail(email)).toBe(true);
    });

    it.each(invalidEmails)('should reject invalid email: %s', (email) => {
      expect(isValidEmail(email)).toBe(false);
    });
  });

  /**
   * Phone Number Validation
   * Accepts international format with + prefix
   */
  describe('isValidPhone', () => {
    const validPhones = [
      '+966501234567',
      '+14155551234',
      '+44123456789',
      '+81901234567',
    ];

    const invalidPhones = [
      '123',
      'abc',
      '++1234567890',
      '',
      '1234',
    ];

    it.each(validPhones)('should accept valid phone: %s', (phone) => {
      expect(isValidPhone(phone)).toBe(true);
    });

    it.each(invalidPhones)('should reject invalid phone: %s', (phone) => {
      expect(isValidPhone(phone)).toBe(false);
    });
  });

  /**
   * Password Strength Validation
   * Requirements: 8+ characters, uppercase, lowercase, number
   */
  describe('isValidPassword', () => {
    const strongPasswords = [
      'Password123',
      'MyStr0ngP@ss',
      'Test1234!',
      'Abcdefg1',
    ];

    const weakPasswords = [
      'weak',           // Too short
      'nouppercase1',   // Missing uppercase
      'NOLOWERCASE1',   // Missing lowercase
      'NoNumbers',      // Missing number
      '12345678',       // Missing letters
      '',               // Empty
    ];

    it.each(strongPasswords)('should accept strong password: %s', (password) => {
      expect(isValidPassword(password)).toBe(true);
    });

    it.each(weakPasswords)('should reject weak password: "%s"', (password) => {
      expect(isValidPassword(password)).toBe(false);
    });
  });

  /**
   * Rating Validation
   * Valid range: 1-5 (integers only)
   */
  describe('isValidRating', () => {
    it.each([1, 2, 3, 4, 5])('should accept valid rating: %d', (rating) => {
      expect(isValidRating(rating)).toBe(true);
    });

    it.each([0, 6, -1, 3.5, 4.9])('should reject invalid rating: %d', (rating) => {
      expect(isValidRating(rating)).toBe(false);
    });
  });

  /**
   * Future Date Validation
   */
  describe('isFutureDate', () => {
    it('should return true for future dates', () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      expect(isFutureDate(futureDate)).toBe(true);
    });

    it('should return true for tomorrow', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      expect(isFutureDate(tomorrow)).toBe(true);
    });

    it('should return false for past dates', () => {
      const pastDate = new Date('2020-01-01');
      expect(isFutureDate(pastDate)).toBe(false);
    });

    it('should return false for current time', () => {
      const now = new Date();
      expect(isFutureDate(now)).toBe(false);
    });
  });

  /**
   * Card Number Validation (Luhn Algorithm)
   */
  describe('isValidCardNumber', () => {
    // Valid test card numbers (pass Luhn check)
    const validCards = [
      '4111111111111111', // Visa test
      '5500000000000004', // Mastercard test
      '378282246310005',  // Amex test
    ];

    const invalidCards = [
      '1234567890123456', // Fails Luhn
      '123',              // Too short
      'abcd1234abcd1234', // Non-numeric
    ];

    it.each(validCards)('should accept valid card: %s', (card) => {
      expect(isValidCardNumber(card)).toBe(true);
    });

    it.each(invalidCards)('should reject invalid card: %s', (card) => {
      expect(isValidCardNumber(card)).toBe(false);
    });
  });

  /**
   * CVV Validation
   * Valid: 3-4 digits
   */
  describe('isValidCVV', () => {
    it.each(['123', '1234', '000'])('should accept valid CVV: %s', (cvv) => {
      expect(isValidCVV(cvv)).toBe(true);
    });

    it.each(['12', '12345', 'abc', ''])('should reject invalid CVV: "%s"', (cvv) => {
      expect(isValidCVV(cvv)).toBe(false);
    });
  });
});

/**
 * ============================================================================
 * FORMATTER UTILITIES TESTS
 * ============================================================================
 */
describe('Formatter Utilities', () => {
  /**
   * Price Formatting
   */
  describe('formatPrice', () => {
    it('should format price with currency and thousand separators', () => {
      const formatted = formatPrice(1500, Currency.SAR);
      expect(formatted).toContain('1,500');
      expect(formatted).toContain('SAR');
    });

    it('should handle decimal amounts', () => {
      const formatted = formatPrice(99.99, Currency.SAR);
      expect(formatted).toContain('99.99');
    });
  });

  /**
   * Duration Formatting
   */
  describe('formatDuration', () => {
    it('should format hours correctly with plural', () => {
      expect(formatDuration(4)).toBe('4 hours');
      expect(formatDuration(2)).toBe('2 hours');
    });

    it('should format single hour correctly', () => {
      expect(formatDuration(1)).toBe('1 hour');
    });

    it('should format days correctly', () => {
      expect(formatDuration(0, 2)).toBe('2 days');
      expect(formatDuration(0, 1)).toBe('1 day');
    });
  });

  /**
   * Text Truncation
   */
  describe('truncateText', () => {
    it('should truncate long text with ellipsis', () => {
      const text = 'This is a very long text that needs to be truncated';
      const result = truncateText(text, 20);

      expect(result.length).toBeLessThanOrEqual(23); // 20 chars + "..."
      expect(result).toMatch(/\.\.\.$/);
    });

    it('should not truncate short text', () => {
      const text = 'Short text';
      expect(truncateText(text, 20)).toBe('Short text');
    });

    it('should handle text exactly at limit', () => {
      const text = 'Exactly twenty chars';
      expect(truncateText(text, 20)).toBe('Exactly twenty chars');
    });
  });

  /**
   * Word Capitalization
   */
  describe('capitalizeWords', () => {
    it('should capitalize first letter of each word', () => {
      expect(capitalizeWords('hello world')).toBe('Hello World');
    });

    it('should handle already uppercase text', () => {
      expect(capitalizeWords('HELLO WORLD')).toBe('Hello World');
    });

    it('should handle single word', () => {
      expect(capitalizeWords('hello')).toBe('Hello');
    });
  });

  /**
   * Initials Extraction
   */
  describe('getInitials', () => {
    it('should return uppercase initials', () => {
      expect(getInitials('John', 'Smith')).toBe('JS');
      expect(getInitials('ahmed', 'ali')).toBe('AA');
    });

    it('should handle empty strings', () => {
      expect(getInitials('', '')).toBe('');
    });
  });

  /**
   * Card Number Masking
   */
  describe('maskCardNumber', () => {
    it('should mask card number showing last 4 digits', () => {
      expect(maskCardNumber('4242')).toBe('**** **** **** 4242');
    });

    it('should handle partial card numbers', () => {
      expect(maskCardNumber('1234')).toBe('**** **** **** 1234');
    });
  });
});
