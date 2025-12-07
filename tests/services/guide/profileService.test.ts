/**
 * Tests for Guide Profile Service
 */

import {
  getGuideProfile,
  updateGuideProfile,
  uploadProfileImage,
  uploadCoverImage,
  updateBio,
  updateLanguages,
  updateSpecialties,
  updateHourlyRate,
  updateSocialLinks,
  getPublicProfile,
  submitVerificationDocuments,
  getVerificationStatus,
  changePassword,
  deleteAccount,
  GuideProfileError,
} from '../../../src/services/guide/profileService';
import { resetMockGuides, addMockGuide, getMockGuideById } from '../../../src/repositories/mockData/guides';
import { VerificationStatus } from '../../../src/models/Guide';
import { UserRole } from '../../../src/types/enums';
import { GUIDE } from '../../../src/config/constants';
import { hashPassword } from '../../../src/utils/generators';

// Standard test password - must match what's used in the test cases
const TEST_PASSWORD = 'Test1234!';

describe('Guide Profile Service', () => {
  const testGuideId = 'guide-profile-001';
  let testPasswordHash: string;

  // Create test guide template (password hash will be set in beforeEach)
  const createTestGuide = (passwordHash: string) => ({
    id: testGuideId,
    email: 'profile.guide@test.com',
    phone: '+966501234567',
    password: passwordHash,
    role: UserRole.GUIDE,
    firstName: 'Profile',
    lastName: 'Guide',
    bio: 'Test guide for profile testing',
    languages: ['English', 'Arabic'],
    specialties: ['City Tours', 'Historical Tours'],
    hourlyRate: 200,
    rating: 4.5,
    profileImage: 'https://example.com/profile.jpg',
    coverImage: 'https://example.com/cover.jpg',
    isVerified: false,
    verificationStatus: VerificationStatus.PENDING,
    verificationDocuments: [],
    iban: 'SA0380000000608010167519',
    availableHours: {
      sunday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      tuesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      wednesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      thursday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      friday: { isAvailable: false, slots: [] },
      saturday: { isAvailable: true, slots: [{ start: '10:00', end: '16:00' }] },
    },
    completedTours: 50,
    reviewCount: 25,
    socialLinks: {
      instagram: 'test_guide',
      twitter: 'testguide',
    },
    isEmailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  beforeEach(() => {
    resetMockGuides();
    // Generate bcrypt hash for test password
    testPasswordHash = hashPassword(TEST_PASSWORD);
    addMockGuide(createTestGuide(testPasswordHash) as any);
  });

  describe('getGuideProfile', () => {
    it('should return guide profile', async () => {
      const profile = await getGuideProfile(testGuideId);

      expect(profile).toBeDefined();
      expect(profile.id).toBe(testGuideId);
      expect(profile.email).toBe('profile.guide@test.com');
      expect(profile.firstName).toBe('Profile');
      expect(profile.lastName).toBe('Guide');
      expect(profile.bio).toBe('Test guide for profile testing');
      expect(profile.languages).toEqual(['English', 'Arabic']);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getGuideProfile('non-existent')).rejects.toThrow(
        GuideProfileError
      );
    });

    it('should include all profile fields', async () => {
      const profile = await getGuideProfile(testGuideId);

      expect(profile).toHaveProperty('id');
      expect(profile).toHaveProperty('email');
      expect(profile).toHaveProperty('phone');
      expect(profile).toHaveProperty('firstName');
      expect(profile).toHaveProperty('lastName');
      expect(profile).toHaveProperty('bio');
      expect(profile).toHaveProperty('languages');
      expect(profile).toHaveProperty('specialties');
      expect(profile).toHaveProperty('hourlyRate');
      expect(profile).toHaveProperty('rating');
      expect(profile).toHaveProperty('profileImage');
      expect(profile).toHaveProperty('coverImage');
      expect(profile).toHaveProperty('isVerified');
      expect(profile).toHaveProperty('verificationStatus');
      expect(profile).toHaveProperty('completedTours');
      expect(profile).toHaveProperty('reviewCount');
      expect(profile).toHaveProperty('socialLinks');
      expect(profile).toHaveProperty('availableHours');
    });
  });

  describe('updateGuideProfile', () => {
    it('should update profile successfully', async () => {
      const profile = await updateGuideProfile(testGuideId, {
        firstName: 'Updated',
        lastName: 'Name',
      });

      expect(profile.firstName).toBe('Updated');
      expect(profile.lastName).toBe('Name');
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        updateGuideProfile('non-existent', { firstName: 'Test' })
      ).rejects.toThrow(GuideProfileError);
    });

    it('should throw error for invalid phone number', async () => {
      await expect(
        updateGuideProfile(testGuideId, { phone: 'invalid-phone' })
      ).rejects.toThrow(GuideProfileError);
    });

    it('should throw error for bio exceeding max length', async () => {
      const longBio = 'a'.repeat(GUIDE.MAX_BIO_LENGTH + 1);

      await expect(
        updateGuideProfile(testGuideId, { bio: longBio })
      ).rejects.toThrow(GuideProfileError);
    });

    it('should throw error for invalid hourly rate (below minimum)', async () => {
      await expect(
        updateGuideProfile(testGuideId, { hourlyRate: GUIDE.MIN_HOURLY_RATE - 1 })
      ).rejects.toThrow(GuideProfileError);
    });

    it('should throw error for invalid hourly rate (above maximum)', async () => {
      await expect(
        updateGuideProfile(testGuideId, { hourlyRate: GUIDE.MAX_HOURLY_RATE + 1 })
      ).rejects.toThrow(GuideProfileError);
    });

    it('should throw error for too many languages', async () => {
      const tooManyLanguages = Array(GUIDE.MAX_LANGUAGES + 1).fill('Language');

      await expect(
        updateGuideProfile(testGuideId, { languages: tooManyLanguages })
      ).rejects.toThrow(GuideProfileError);
    });

    it('should throw error for too many specialties', async () => {
      const tooManySpecialties = Array(GUIDE.MAX_SPECIALTIES + 1).fill('Specialty');

      await expect(
        updateGuideProfile(testGuideId, { specialties: tooManySpecialties })
      ).rejects.toThrow(GuideProfileError);
    });

    it('should update social links', async () => {
      const profile = await updateGuideProfile(testGuideId, {
        socialLinks: {
          instagram: 'new_instagram',
          website: 'https://newsite.com',
        },
      });

      expect(profile.socialLinks?.instagram).toBe('new_instagram');
      expect(profile.socialLinks?.website).toBe('https://newsite.com');
    });

    it('should accept valid phone number format', async () => {
      const profile = await updateGuideProfile(testGuideId, {
        phone: '+966501234568',
      });

      expect(profile.phone).toBe('+966501234568');
    });
  });

  describe('uploadProfileImage', () => {
    it('should upload profile image', async () => {
      const imageUrl = 'https://example.com/new-profile.jpg';
      const result = await uploadProfileImage(testGuideId, imageUrl);

      expect(result).toBe(imageUrl);

      const guide = getMockGuideById(testGuideId);
      expect(guide?.profileImage).toBe(imageUrl);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        uploadProfileImage('non-existent', 'https://example.com/image.jpg')
      ).rejects.toThrow(GuideProfileError);
    });
  });

  describe('uploadCoverImage', () => {
    it('should upload cover image', async () => {
      const imageUrl = 'https://example.com/new-cover.jpg';
      const result = await uploadCoverImage(testGuideId, imageUrl);

      expect(result).toBe(imageUrl);

      const guide = getMockGuideById(testGuideId);
      expect(guide?.coverImage).toBe(imageUrl);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        uploadCoverImage('non-existent', 'https://example.com/image.jpg')
      ).rejects.toThrow(GuideProfileError);
    });
  });

  describe('updateBio', () => {
    it('should update bio', async () => {
      const newBio = 'This is my updated bio';
      await updateBio(testGuideId, newBio);

      const guide = getMockGuideById(testGuideId);
      expect(guide?.bio).toBe(newBio);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(updateBio('non-existent', 'New bio')).rejects.toThrow(
        GuideProfileError
      );
    });

    it('should throw error for bio exceeding max length', async () => {
      const longBio = 'a'.repeat(GUIDE.MAX_BIO_LENGTH + 1);

      await expect(updateBio(testGuideId, longBio)).rejects.toThrow(
        GuideProfileError
      );
    });
  });

  describe('updateLanguages', () => {
    it('should update languages', async () => {
      const newLanguages = ['English', 'Arabic', 'French'];
      await updateLanguages(testGuideId, newLanguages);

      const guide = getMockGuideById(testGuideId);
      expect(guide?.languages).toEqual(newLanguages);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(updateLanguages('non-existent', ['English'])).rejects.toThrow(
        GuideProfileError
      );
    });

    it('should throw error for too many languages', async () => {
      const tooManyLanguages = Array(GUIDE.MAX_LANGUAGES + 1).fill('Language');

      await expect(updateLanguages(testGuideId, tooManyLanguages)).rejects.toThrow(
        GuideProfileError
      );
    });
  });

  describe('updateSpecialties', () => {
    it('should update specialties', async () => {
      const newSpecialties = ['City Tours', 'Adventure Tours'];
      await updateSpecialties(testGuideId, newSpecialties);

      const guide = getMockGuideById(testGuideId);
      expect(guide?.specialties).toEqual(newSpecialties);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        updateSpecialties('non-existent', ['City Tours'])
      ).rejects.toThrow(GuideProfileError);
    });

    it('should throw error for too many specialties', async () => {
      const tooManySpecialties = Array(GUIDE.MAX_SPECIALTIES + 1).fill('Specialty');

      await expect(
        updateSpecialties(testGuideId, tooManySpecialties)
      ).rejects.toThrow(GuideProfileError);
    });
  });

  describe('updateHourlyRate', () => {
    it('should update hourly rate', async () => {
      const newRate = 300;
      await updateHourlyRate(testGuideId, newRate);

      const guide = getMockGuideById(testGuideId);
      expect(guide?.hourlyRate).toBe(newRate);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(updateHourlyRate('non-existent', 200)).rejects.toThrow(
        GuideProfileError
      );
    });

    it('should throw error for rate below minimum', async () => {
      await expect(
        updateHourlyRate(testGuideId, GUIDE.MIN_HOURLY_RATE - 1)
      ).rejects.toThrow(GuideProfileError);
    });

    it('should throw error for rate above maximum', async () => {
      await expect(
        updateHourlyRate(testGuideId, GUIDE.MAX_HOURLY_RATE + 1)
      ).rejects.toThrow(GuideProfileError);
    });
  });

  describe('updateSocialLinks', () => {
    it('should update social links', async () => {
      const newLinks = {
        instagram: 'new_instagram',
        twitter: 'new_twitter',
        website: 'https://example.com',
      };
      await updateSocialLinks(testGuideId, newLinks);

      const guide = getMockGuideById(testGuideId);
      expect(guide?.socialLinks).toEqual(newLinks);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        updateSocialLinks('non-existent', { instagram: 'test' })
      ).rejects.toThrow(GuideProfileError);
    });
  });

  describe('getPublicProfile', () => {
    it('should return public profile', async () => {
      const publicProfile = await getPublicProfile(testGuideId);

      expect(publicProfile).toBeDefined();
      expect(publicProfile.id).toBe(testGuideId);
      expect(publicProfile.firstName).toBe('Profile');
      expect(publicProfile.lastName).toBe('Guide');
      expect(publicProfile.bio).toBeDefined();
      expect(publicProfile.rating).toBeDefined();
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getPublicProfile('non-existent')).rejects.toThrow(
        GuideProfileError
      );
    });

    it('should not include sensitive information', async () => {
      const publicProfile = await getPublicProfile(testGuideId);

      expect(publicProfile).not.toHaveProperty('email');
      expect(publicProfile).not.toHaveProperty('phone');
      expect(publicProfile).not.toHaveProperty('password');
      expect(publicProfile).not.toHaveProperty('iban');
    });
  });

  describe('submitVerificationDocuments', () => {
    it('should submit verification documents', async () => {
      const documents = ['https://example.com/doc1.pdf', 'https://example.com/doc2.pdf'];
      await submitVerificationDocuments(testGuideId, documents);

      const guide = getMockGuideById(testGuideId);
      expect(guide?.verificationDocuments).toEqual(documents);
      expect(guide?.verificationStatus).toBe(VerificationStatus.SUBMITTED);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        submitVerificationDocuments('non-existent', ['doc.pdf'])
      ).rejects.toThrow(GuideProfileError);
    });

    it('should throw error when guide is already verified', async () => {
      // Update guide to verified status
      addMockGuide({
        ...createTestGuide(testPasswordHash),
        id: 'verified-guide-001',
        email: 'verified@test.com',
        verificationStatus: VerificationStatus.VERIFIED,
        isVerified: true,
      } as any);

      await expect(
        submitVerificationDocuments('verified-guide-001', ['doc.pdf'])
      ).rejects.toThrow(GuideProfileError);
    });
  });

  describe('getVerificationStatus', () => {
    it('should return verification status', async () => {
      const status = await getVerificationStatus(testGuideId);
      expect(status).toBe(VerificationStatus.PENDING);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getVerificationStatus('non-existent')).rejects.toThrow(
        GuideProfileError
      );
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      // Use TEST_PASSWORD which matches the bcrypt hash created in beforeEach
      await changePassword(testGuideId, TEST_PASSWORD, 'NewPassword456!');

      // Verify password was changed by checking it's different from original hash
      const guide = getMockGuideById(testGuideId);
      expect(guide?.password).not.toBe(testPasswordHash);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        changePassword('non-existent', 'old', 'new')
      ).rejects.toThrow(GuideProfileError);
    });

    it('should throw error for incorrect current password', async () => {
      await expect(
        changePassword(testGuideId, 'WrongPassword123', 'NewPassword456')
      ).rejects.toThrow(GuideProfileError);
    });

    it('should throw error for invalid new password', async () => {
      await expect(
        changePassword(testGuideId, TEST_PASSWORD, 'weak')
      ).rejects.toThrow(GuideProfileError);
    });
  });

  describe('deleteAccount', () => {
    it('should delete account successfully', async () => {
      await deleteAccount(testGuideId);

      const guide = getMockGuideById(testGuideId);
      expect(guide).toBeUndefined();
    });

    it('should throw error for non-existent guide', async () => {
      await expect(deleteAccount('non-existent')).rejects.toThrow(
        GuideProfileError
      );
    });
  });
});
