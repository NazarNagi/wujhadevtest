/**
 * Tests for Guide Authentication Service
 */

import {
  registerGuide,
  loginGuide,
  logoutGuide,
  forgotPassword,
  GuideAuthError,
} from '../../src/services/guide/authService';
import { resetMockGuides, getMockGuideByEmail } from '../../src/repositories/mockData/guides';
import { resetMockGuideStores } from '../../src/repositories/mockData/guideStores';

describe('Guide Authentication Service', () => {
  beforeEach(() => {
    resetMockGuides();
    resetMockGuideStores();
  });

  describe('registerGuide', () => {
    const validRegistrationData = {
      email: 'newguide@example.com',
      phone: '+966509876543',
      password: 'Password123',
      firstName: 'New',
      lastName: 'Guide',
      bio: 'I am a new guide',
      languages: ['Arabic', 'English'],
      specialties: ['Historical Tours'],
      hourlyRate: 200,
    };

    it('should register a new guide successfully', async () => {
      const guide = await registerGuide(validRegistrationData);

      expect(guide).toBeDefined();
      expect(guide.email).toBe('newguide@example.com');
      expect(guide.firstName).toBe('New');
      expect(guide.lastName).toBe('Guide');
      expect(guide.isEmailVerified).toBe(false);
      expect(guide.isVerified).toBe(false);
      expect(guide.verificationStatus).toBe('pending_verification');
      expect(guide.verificationSubmittedAt).toBeDefined();
      expect(guide.autoApprovalEligibleAt).toBeDefined();
      // Auto-approval date should be 7 days from registration
      const expectedAutoApproval = new Date(guide.verificationSubmittedAt!);
      expectedAutoApproval.setDate(expectedAutoApproval.getDate() + 7);
      expect(guide.autoApprovalEligibleAt!.getTime()).toBe(expectedAutoApproval.getTime());
    });

    it('should throw error for existing email', async () => {
      const existingEmailData = {
        ...validRegistrationData,
        email: 'ahmed.almutairi@example.com', // Already exists in mock data
      };

      await expect(registerGuide(existingEmailData)).rejects.toThrow(GuideAuthError);
    });

    it('should throw error for invalid email format', async () => {
      const invalidEmailData = {
        ...validRegistrationData,
        email: 'invalid-email',
      };

      await expect(registerGuide(invalidEmailData)).rejects.toThrow(GuideAuthError);
    });

    it('should throw error for weak password', async () => {
      const weakPasswordData = {
        ...validRegistrationData,
        password: 'weak',
      };

      await expect(registerGuide(weakPasswordData)).rejects.toThrow(GuideAuthError);
    });

    it('should set default values for optional fields', async () => {
      const minimalData = {
        email: 'minimal@example.com',
        phone: '+966509876543',
        password: 'Password123',
        firstName: 'Minimal',
        lastName: 'Guide',
      };

      const guide = await registerGuide(minimalData);

      expect(guide.bio).toBe('');
      expect(guide.languages).toEqual(['English']);
      expect(guide.hourlyRate).toBe(100);
      expect(guide.rating).toBe(0);
      expect(guide.completedTours).toBe(0);
    });
  });

  describe('loginGuide', () => {
    it('should login successfully with correct credentials', async () => {
      // First register a guide
      await registerGuide({
        email: 'login-test@example.com',
        phone: '+966509876543',
        password: 'Password123',
        firstName: 'Login',
        lastName: 'Test',
      });

      // Manually verify email for test
      const guide = getMockGuideByEmail('login-test@example.com');
      if (guide) {
        guide.isEmailVerified = true;
      }

      const result = await loginGuide('login-test@example.com', 'Password123');

      expect(result).toBeDefined();
      expect(result.token).toBeDefined();
      expect(result.guide.email).toBe('login-test@example.com');
      expect(result.expiresAt).toBeInstanceOf(Date);
    });

    it('should throw error for non-existent email', async () => {
      await expect(loginGuide('nonexistent@example.com', 'Password123')).rejects.toThrow(
        GuideAuthError
      );
    });

    it('should throw error for incorrect password', async () => {
      await expect(loginGuide('ahmed.almutairi@example.com', 'WrongPassword123')).rejects.toThrow(
        GuideAuthError
      );
    });

    it('should throw error for unverified email', async () => {
      // Register but don't verify
      await registerGuide({
        email: 'unverified@example.com',
        phone: '+966509876543',
        password: 'Password123',
        firstName: 'Unverified',
        lastName: 'Test',
      });

      await expect(loginGuide('unverified@example.com', 'Password123')).rejects.toThrow(GuideAuthError);
    });
  });

  describe('logoutGuide', () => {
    it('should logout successfully for existing guide', async () => {
      await expect(logoutGuide('guide-001')).resolves.not.toThrow();
    });

    it('should throw error for non-existent guide', async () => {
      await expect(logoutGuide('non-existent-id')).rejects.toThrow(GuideAuthError);
    });
  });

  describe('forgotPassword', () => {
    it('should not throw error for existing email', async () => {
      await expect(forgotPassword('ahmed.almutairi@example.com')).resolves.not.toThrow();
    });

    it('should not throw error for non-existent email (security)', async () => {
      // Should not reveal if email exists
      await expect(forgotPassword('nonexistent@example.com')).resolves.not.toThrow();
    });
  });
});
