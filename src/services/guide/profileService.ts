/**
 * Profile Service for Guide
 * Handles profile management operations
 */

import { Guide, GuideProfile, PublicGuideProfile, VerificationStatus, SocialLinks } from '../../models/Guide';
import { UpdateGuideProfileDTO } from '../../types/dto/guide';
import {
  getMockGuideById,
  updateMockGuide,
  deleteMockGuide,
} from '../../repositories/mockData/guides';
import { hashPassword, verifyPassword } from '../../utils/generators';
import { isValidPhone, isNonEmptyString, isValidPassword } from '../../utils/validators';
import { GUIDE } from '../../config/constants';

/**
 * Custom error class for profile errors
 */
export class GuideProfileError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'GuideProfileError';
  }
}

/**
 * Gets a guide's own profile by ID
 * @param guideId - Guide ID
 * @returns Guide profile
 * @throws GuideProfileError if guide not found
 */
export async function getGuideProfile(guideId: string): Promise<GuideProfile> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  return {
    id: guide.id,
    email: guide.email,
    phone: guide.phone,
    firstName: guide.firstName,
    lastName: guide.lastName,
    bio: guide.bio,
    languages: guide.languages,
    specialties: guide.specialties,
    hourlyRate: guide.hourlyRate,
    rating: guide.rating,
    profileImage: guide.profileImage,
    coverImage: guide.coverImage,
    isVerified: guide.isVerified,
    verificationStatus: guide.verificationStatus,
    completedTours: guide.completedTours,
    reviewCount: guide.reviewCount,
    socialLinks: guide.socialLinks,
    availableHours: guide.availableHours,
    iban: guide.iban,
    isEmailVerified: guide.isEmailVerified,
    createdAt: guide.createdAt,
    updatedAt: guide.updatedAt,
  };
}

/**
 * Updates a guide's profile
 * @param guideId - Guide ID
 * @param data - Update data
 * @returns Updated guide profile
 * @throws GuideProfileError if update fails
 */
export async function updateGuideProfile(
  guideId: string,
  data: UpdateGuideProfileDTO
): Promise<GuideProfile> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  // Validate phone if provided
  if (data.phone && !isValidPhone(data.phone)) {
    throw new GuideProfileError('Invalid phone number format', 'VALIDATION_ERROR');
  }

  // Validate bio length
  if (data.bio && data.bio.length > GUIDE.MAX_BIO_LENGTH) {
    throw new GuideProfileError(`Bio cannot exceed ${GUIDE.MAX_BIO_LENGTH} characters`, 'VALIDATION_ERROR');
  }

  // Validate hourly rate
  if (data.hourlyRate !== undefined) {
    if (data.hourlyRate < GUIDE.MIN_HOURLY_RATE || data.hourlyRate > GUIDE.MAX_HOURLY_RATE) {
      throw new GuideProfileError(
        `Hourly rate must be between ${GUIDE.MIN_HOURLY_RATE} and ${GUIDE.MAX_HOURLY_RATE} SAR`,
        'VALIDATION_ERROR'
      );
    }
  }

  // Validate languages
  if (data.languages && data.languages.length > GUIDE.MAX_LANGUAGES) {
    throw new GuideProfileError(`Cannot have more than ${GUIDE.MAX_LANGUAGES} languages`, 'VALIDATION_ERROR');
  }

  // Validate specialties
  if (data.specialties && data.specialties.length > GUIDE.MAX_SPECIALTIES) {
    throw new GuideProfileError(`Cannot have more than ${GUIDE.MAX_SPECIALTIES} specialties`, 'VALIDATION_ERROR');
  }

  // Update guide
  const updatedGuide = updateMockGuide(guideId, {
    firstName: data.firstName ?? guide.firstName,
    lastName: data.lastName ?? guide.lastName,
    phone: data.phone ?? guide.phone,
    bio: data.bio ?? guide.bio,
    languages: data.languages ?? guide.languages,
    specialties: data.specialties ?? guide.specialties,
    hourlyRate: data.hourlyRate ?? guide.hourlyRate,
    socialLinks: data.socialLinks ?? guide.socialLinks,
  });

  if (!updatedGuide) {
    throw new GuideProfileError('Failed to update profile', 'UPDATE_FAILED');
  }

  return getGuideProfile(guideId);
}

/**
 * Uploads a profile image for the guide
 * @param guideId - Guide ID
 * @param imageUrl - Image URL
 * @returns Updated image URL
 */
export async function uploadProfileImage(guideId: string, imageUrl: string): Promise<string> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  const updatedGuide = updateMockGuide(guideId, { profileImage: imageUrl });

  if (!updatedGuide) {
    throw new GuideProfileError('Failed to upload profile image', 'UPLOAD_FAILED');
  }

  return imageUrl;
}

/**
 * Uploads a cover image for the guide
 * @param guideId - Guide ID
 * @param imageUrl - Image URL
 * @returns Updated image URL
 */
export async function uploadCoverImage(guideId: string, imageUrl: string): Promise<string> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  const updatedGuide = updateMockGuide(guideId, { coverImage: imageUrl });

  if (!updatedGuide) {
    throw new GuideProfileError('Failed to upload cover image', 'UPLOAD_FAILED');
  }

  return imageUrl;
}

/**
 * Updates guide's bio
 * @param guideId - Guide ID
 * @param bio - New bio
 */
export async function updateBio(guideId: string, bio: string): Promise<void> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  if (bio.length > GUIDE.MAX_BIO_LENGTH) {
    throw new GuideProfileError(`Bio cannot exceed ${GUIDE.MAX_BIO_LENGTH} characters`, 'VALIDATION_ERROR');
  }

  updateMockGuide(guideId, { bio });
}

/**
 * Updates guide's languages
 * @param guideId - Guide ID
 * @param languages - Languages array
 */
export async function updateLanguages(guideId: string, languages: string[]): Promise<void> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  if (languages.length > GUIDE.MAX_LANGUAGES) {
    throw new GuideProfileError(`Cannot have more than ${GUIDE.MAX_LANGUAGES} languages`, 'VALIDATION_ERROR');
  }

  updateMockGuide(guideId, { languages });
}

/**
 * Updates guide's specialties
 * @param guideId - Guide ID
 * @param specialties - Specialties array
 */
export async function updateSpecialties(guideId: string, specialties: string[]): Promise<void> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  if (specialties.length > GUIDE.MAX_SPECIALTIES) {
    throw new GuideProfileError(`Cannot have more than ${GUIDE.MAX_SPECIALTIES} specialties`, 'VALIDATION_ERROR');
  }

  updateMockGuide(guideId, { specialties });
}

/**
 * Updates guide's hourly rate
 * @param guideId - Guide ID
 * @param rate - New hourly rate
 */
export async function updateHourlyRate(guideId: string, rate: number): Promise<void> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  if (rate < GUIDE.MIN_HOURLY_RATE || rate > GUIDE.MAX_HOURLY_RATE) {
    throw new GuideProfileError(
      `Hourly rate must be between ${GUIDE.MIN_HOURLY_RATE} and ${GUIDE.MAX_HOURLY_RATE} SAR`,
      'VALIDATION_ERROR'
    );
  }

  updateMockGuide(guideId, { hourlyRate: rate });
}

/**
 * Updates guide's social links
 * @param guideId - Guide ID
 * @param links - Social links
 */
export async function updateSocialLinks(guideId: string, links: SocialLinks): Promise<void> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  updateMockGuide(guideId, { socialLinks: links });
}

/**
 * Gets public profile for a guide (viewable by tourists)
 * @param guideId - Guide ID
 * @returns Public guide profile
 */
export async function getPublicProfile(guideId: string): Promise<PublicGuideProfile> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  return {
    id: guide.id,
    firstName: guide.firstName,
    lastName: guide.lastName,
    bio: guide.bio,
    languages: guide.languages,
    specialties: guide.specialties,
    hourlyRate: guide.hourlyRate,
    rating: guide.rating,
    profileImage: guide.profileImage,
    coverImage: guide.coverImage,
    isVerified: guide.isVerified,
    completedTours: guide.completedTours,
    reviewCount: guide.reviewCount,
    socialLinks: guide.socialLinks,
  };
}

/**
 * Submits verification documents
 * @param guideId - Guide ID
 * @param documents - Array of document URLs
 */
export async function submitVerificationDocuments(guideId: string, documents: string[]): Promise<void> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  if (guide.verificationStatus === VerificationStatus.VERIFIED) {
    throw new GuideProfileError('Guide is already verified', 'ALREADY_VERIFIED');
  }

  updateMockGuide(guideId, {
    verificationDocuments: documents,
    verificationStatus: VerificationStatus.SUBMITTED,
  });
}

/**
 * Gets verification status
 * @param guideId - Guide ID
 * @returns Verification status
 */
export async function getVerificationStatus(guideId: string): Promise<VerificationStatus> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  return guide.verificationStatus;
}

/**
 * Changes a guide's password
 * @param guideId - Guide ID
 * @param oldPassword - Current password
 * @param newPassword - New password
 * @throws GuideProfileError if password change fails
 */
export async function changePassword(
  guideId: string,
  oldPassword: string,
  newPassword: string
): Promise<void> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  // Verify old password
  if (!verifyPassword(oldPassword, guide.password)) {
    throw new GuideProfileError('Current password is incorrect', 'INVALID_PASSWORD');
  }

  // Validate new password
  if (!isValidPassword(newPassword)) {
    throw new GuideProfileError(
      'New password must be at least 8 characters with uppercase, lowercase, and number',
      'VALIDATION_ERROR'
    );
  }

  // Update password
  updateMockGuide(guideId, {
    password: hashPassword(newPassword),
  });
}

/**
 * Deletes a guide's account
 * @param guideId - Guide ID
 * @throws GuideProfileError if deletion fails
 */
export async function deleteAccount(guideId: string): Promise<void> {
  const guide = getMockGuideById(guideId);

  if (!guide) {
    throw new GuideProfileError('Guide not found', 'NOT_FOUND');
  }

  // In a real implementation, we would:
  // 1. Cancel any pending trips
  // 2. Handle pending bookings
  // 3. Process outstanding withdrawals
  // 4. Anonymize or delete related data

  const deleted = deleteMockGuide(guideId);

  if (!deleted) {
    throw new GuideProfileError('Failed to delete account', 'DELETE_FAILED');
  }
}
