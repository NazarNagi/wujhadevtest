/**
 * Tests for Authentication Service
 */

import {
  registerTourist,
  loginTourist,
  logoutTourist,
  forgotPassword,
  AuthError,
} from '../../src/services/tourist/authService';
import { resetMockTourists, getMockTouristByEmail } from '../../src/repositories/mockData/tourists';

describe('Authentication Service', () => {
  beforeEach(() => {
    resetMockTourists();
  });

  describe('registerTourist', () => {
    const validRegistrationData = {
      email: 'newtourist@example.com',
      phone: '+966509876543',
      password: 'Password123',
      firstName: 'New',
      lastName: 'Tourist',
      nationality: 'Saudi Arabia',
      preferredLanguage: 'Arabic',
    };

    it('should register a new tourist successfully', async () => {
      const tourist = await registerTourist(validRegistrationData);

      expect(tourist).toBeDefined();
      expect(tourist.email).toBe('newtourist@example.com');
      expect(tourist.firstName).toBe('New');
      expect(tourist.lastName).toBe('Tourist');
      expect(tourist.isEmailVerified).toBe(false);
    });

    it('should throw error for existing email', async () => {
      const existingEmailData = {
        ...validRegistrationData,
        email: 'john.smith@example.com', // Already exists in mock data
      };

      await expect(registerTourist(existingEmailData)).rejects.toThrow(AuthError);
    });

    it('should throw error for invalid email format', async () => {
      const invalidEmailData = {
        ...validRegistrationData,
        email: 'invalid-email',
      };

      await expect(registerTourist(invalidEmailData)).rejects.toThrow(AuthError);
    });

    it('should throw error for weak password', async () => {
      const weakPasswordData = {
        ...validRegistrationData,
        password: 'weak',
      };

      await expect(registerTourist(weakPasswordData)).rejects.toThrow(AuthError);
    });

    it('should throw error for missing first name', async () => {
      const missingNameData = {
        ...validRegistrationData,
        firstName: '',
      };

      await expect(registerTourist(missingNameData)).rejects.toThrow(AuthError);
    });
  });

  describe('loginTourist', () => {
    it('should login successfully with correct credentials', async () => {
      // First register a tourist
      await registerTourist({
        email: 'login-test@example.com',
        phone: '+966509876543',
        password: 'Password123',
        firstName: 'Login',
        lastName: 'Test',
      });

      // Manually verify email for test
      const tourist = getMockTouristByEmail('login-test@example.com');
      if (tourist) {
        tourist.isEmailVerified = true;
      }

      const result = await loginTourist('login-test@example.com', 'Password123');

      expect(result).toBeDefined();
      expect(result.token).toBeDefined();
      expect(result.tourist.email).toBe('login-test@example.com');
      expect(result.expiresAt).toBeInstanceOf(Date);
    });

    it('should throw error for non-existent email', async () => {
      await expect(loginTourist('nonexistent@example.com', 'Password123')).rejects.toThrow(
        AuthError
      );
    });

    it('should throw error for incorrect password', async () => {
      // Using existing mock tourist
      await expect(loginTourist('john.smith@example.com', 'WrongPassword123')).rejects.toThrow(
        AuthError
      );
    });

    it('should allow login without email verification in development mode', async () => {
      // Note: Email verification is intentionally skipped in development mode
      // In production, this would throw AuthError with 'EMAIL_NOT_VERIFIED'

      // Register but don't verify
      await registerTourist({
        email: 'unverified@example.com',
        phone: '+966509876543',
        password: 'Password123',
        firstName: 'Unverified',
        lastName: 'Test',
      });

      // Should succeed in development mode (email verification is commented out in authService)
      const result = await loginTourist('unverified@example.com', 'Password123');
      expect(result).toBeDefined();
      expect(result.token).toBeDefined();
      expect(result.tourist.email).toBe('unverified@example.com');
    });
  });

  describe('logoutTourist', () => {
    it('should logout successfully for existing tourist', async () => {
      await expect(logoutTourist('tourist-001')).resolves.not.toThrow();
    });

    it('should throw error for non-existent tourist', async () => {
      await expect(logoutTourist('00000000-0000-0000-0000-000000000000')).rejects.toThrow(AuthError);
    });
  });

  describe('forgotPassword', () => {
    it('should not throw error for existing email', async () => {
      await expect(forgotPassword('john.smith@example.com')).resolves.not.toThrow();
    });

    it('should not throw error for non-existent email (security)', async () => {
      // Should not reveal if email exists
      await expect(forgotPassword('nonexistent@example.com')).resolves.not.toThrow();
    });
  });
});
