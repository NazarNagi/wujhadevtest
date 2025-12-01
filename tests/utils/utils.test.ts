/**
 * Tests for Utility Functions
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

describe('Generator Utilities', () => {
  describe('generateId', () => {
    it('should generate a valid UUID', () => {
      const id = generateId();
      expect(isValidUUID(id)).toBe(true);
    });

    it('should generate unique IDs', () => {
      const ids = new Set<string>();
      for (let i = 0; i < 100; i++) {
        ids.add(generateId());
      }
      expect(ids.size).toBe(100);
    });
  });

  describe('generateBookingReference', () => {
    it('should generate a reference in the WJ-YYYY-XXXXXX format', () => {
      const reference = generateBookingReference();
      const year = new Date().getFullYear();
      expect(reference).toMatch(new RegExp(`^WJ-${year}-[A-HJ-NP-Z2-9]{6}$`));
    });
  });

  describe('generateInvoiceNumber', () => {
    it('should generate an invoice number with correct format', () => {
      const invoiceNumber = generateInvoiceNumber();
      expect(invoiceNumber).toMatch(/^INV-\d{8}-\d{5}$/);
    });
  });

  describe('generateTicketNumber', () => {
    it('should generate a ticket number with correct format', () => {
      const ticketNumber = generateTicketNumber();
      expect(ticketNumber).toMatch(/^TKT-[A-Z0-9]{6}-[A-Z0-9]{4}$/);
    });
  });

  describe('generateTransactionId', () => {
    it('should generate a transaction ID with correct format', () => {
      const transactionId = generateTransactionId();
      expect(transactionId).toMatch(/^TXN-[A-F0-9]{10}$/);
    });
  });

  describe('hashPassword and verifyPassword', () => {
    it('should hash a password', () => {
      const hash = hashPassword('TestPassword123');
      expect(hash).toContain('hashed_TestPassword123_');
    });

    it('should verify correct password', () => {
      const hash = hashPassword('TestPassword123');
      expect(verifyPassword('TestPassword123', hash)).toBe(true);
    });

    it('should not verify incorrect password', () => {
      const hash = hashPassword('TestPassword123');
      expect(verifyPassword('WrongPassword', hash)).toBe(false);
    });
  });
});

describe('Validator Utilities', () => {
  describe('isValidEmail', () => {
    it('should validate correct emails', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co')).toBe(true);
    });

    it('should reject invalid emails', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('invalid@')).toBe(false);
      expect(isValidEmail('@domain.com')).toBe(false);
    });
  });

  describe('isValidPhone', () => {
    it('should validate correct phone numbers', () => {
      expect(isValidPhone('+966501234567')).toBe(true);
      expect(isValidPhone('+14155551234')).toBe(true);
    });

    it('should reject invalid phone numbers', () => {
      expect(isValidPhone('123')).toBe(false);
      expect(isValidPhone('abc')).toBe(false);
    });
  });

  describe('isValidPassword', () => {
    it('should validate strong passwords', () => {
      expect(isValidPassword('Password123')).toBe(true);
      expect(isValidPassword('MyStr0ngP@ss')).toBe(true);
    });

    it('should reject weak passwords', () => {
      expect(isValidPassword('weak')).toBe(false);
      expect(isValidPassword('nouppercase1')).toBe(false);
      expect(isValidPassword('NOLOWERCASE1')).toBe(false);
      expect(isValidPassword('NoNumbers')).toBe(false);
    });
  });

  describe('isValidRating', () => {
    it('should validate ratings 1-5', () => {
      expect(isValidRating(1)).toBe(true);
      expect(isValidRating(5)).toBe(true);
      expect(isValidRating(3)).toBe(true);
    });

    it('should reject invalid ratings', () => {
      expect(isValidRating(0)).toBe(false);
      expect(isValidRating(6)).toBe(false);
      expect(isValidRating(3.5)).toBe(false);
    });
  });

  describe('isFutureDate', () => {
    it('should return true for future dates', () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      expect(isFutureDate(futureDate)).toBe(true);
    });

    it('should return false for past dates', () => {
      const pastDate = new Date('2020-01-01');
      expect(isFutureDate(pastDate)).toBe(false);
    });
  });

  describe('isValidCardNumber', () => {
    it('should validate valid card numbers (Luhn)', () => {
      expect(isValidCardNumber('4111111111111111')).toBe(true);
      expect(isValidCardNumber('5500000000000004')).toBe(true);
    });

    it('should reject invalid card numbers', () => {
      expect(isValidCardNumber('1234567890123456')).toBe(false);
      expect(isValidCardNumber('123')).toBe(false);
    });
  });

  describe('isValidCVV', () => {
    it('should validate 3-4 digit CVVs', () => {
      expect(isValidCVV('123')).toBe(true);
      expect(isValidCVV('1234')).toBe(true);
    });

    it('should reject invalid CVVs', () => {
      expect(isValidCVV('12')).toBe(false);
      expect(isValidCVV('12345')).toBe(false);
      expect(isValidCVV('abc')).toBe(false);
    });
  });
});

describe('Formatter Utilities', () => {
  describe('formatPrice', () => {
    it('should format price with currency', () => {
      const formatted = formatPrice(1500, Currency.SAR);
      expect(formatted).toContain('1,500');
      expect(formatted).toContain('SAR');
    });
  });

  describe('formatDuration', () => {
    it('should format hours correctly', () => {
      expect(formatDuration(4)).toBe('4 hours');
      expect(formatDuration(1)).toBe('1 hour');
    });

    it('should format days correctly', () => {
      expect(formatDuration(0, 2)).toBe('2 days');
      expect(formatDuration(0, 1)).toBe('1 day');
    });
  });

  describe('truncateText', () => {
    it('should truncate long text', () => {
      const text = 'This is a very long text that needs to be truncated';
      expect(truncateText(text, 20)).toBe('This is a very lo...');
    });

    it('should not truncate short text', () => {
      const text = 'Short text';
      expect(truncateText(text, 20)).toBe('Short text');
    });
  });

  describe('capitalizeWords', () => {
    it('should capitalize first letter of each word', () => {
      expect(capitalizeWords('hello world')).toBe('Hello World');
      expect(capitalizeWords('HELLO WORLD')).toBe('Hello World');
    });
  });

  describe('getInitials', () => {
    it('should return initials', () => {
      expect(getInitials('John', 'Smith')).toBe('JS');
      expect(getInitials('ahmed', 'ali')).toBe('AA');
    });
  });

  describe('maskCardNumber', () => {
    it('should mask card number showing last 4 digits', () => {
      expect(maskCardNumber('4242')).toBe('**** **** **** 4242');
    });
  });
});
