/**
 * Profile Service for Tourist
 * Handles profile management operations
 */

import { Tourist } from '../../models/Tourist';
import { UpdateProfileDTO } from '../../types/dto';
import {
  getMockTouristById,
  updateMockTourist,
  deleteMockTourist,
} from '../../repositories/mockData/tourists';
import { hashPassword, verifyPassword } from '../../utils/generators';
import { validatePasswordChange } from '../shared/validationService';
import { isValidEmail, isValidPhone } from '../../utils/validators';

/**
 * Custom error class for profile errors
 */
export class ProfileError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'ProfileError';
  }
}

/**
 * Gets a tourist's profile by ID
 * @param touristId - Tourist ID
 * @returns Tourist profile (without sensitive data)
 * @throws ProfileError if tourist not found
 */
export async function getTouristProfile(touristId: string): Promise<Omit<Tourist, 'password' | 'resetPasswordToken' | 'resetPasswordExpiry' | 'emailVerificationToken'>> {
  const tourist = getMockTouristById(touristId);
  
  if (!tourist) {
    throw new ProfileError('Tourist not found', 'NOT_FOUND');
  }

  // Return profile without sensitive fields
  const {
    password,
    resetPasswordToken,
    resetPasswordExpiry,
    emailVerificationToken,
    ...profile
  } = tourist;

  return profile;
}

/**
 * Updates a tourist's profile
 * @param touristId - Tourist ID
 * @param data - Update data
 * @returns Updated tourist profile
 * @throws ProfileError if update fails
 */
export async function updateTouristProfile(
  touristId: string,
  data: UpdateProfileDTO
): Promise<Omit<Tourist, 'password' | 'resetPasswordToken' | 'resetPasswordExpiry' | 'emailVerificationToken'>> {
  const tourist = getMockTouristById(touristId);
  
  if (!tourist) {
    throw new ProfileError('Tourist not found', 'NOT_FOUND');
  }

  // Validate phone if provided
  if (data.phone && !isValidPhone(data.phone)) {
    throw new ProfileError('Invalid phone number format', 'VALIDATION_ERROR');
  }

  // Update tourist
  const updatedTourist = updateMockTourist(touristId, {
    firstName: data.firstName ?? tourist.firstName,
    lastName: data.lastName ?? tourist.lastName,
    phone: data.phone ?? tourist.phone,
    nationality: data.nationality ?? tourist.nationality,
    passportNumber: data.passportNumber ?? tourist.passportNumber,
    preferredLanguage: data.preferredLanguage ?? tourist.preferredLanguage,
  });

  if (!updatedTourist) {
    throw new ProfileError('Failed to update profile', 'UPDATE_FAILED');
  }

  // Return profile without sensitive fields
  const {
    password,
    resetPasswordToken,
    resetPasswordExpiry,
    emailVerificationToken,
    ...profile
  } = updatedTourist;

  return profile;
}

/**
 * Changes a tourist's password
 * @param touristId - Tourist ID
 * @param oldPassword - Current password
 * @param newPassword - New password
 * @throws ProfileError if password change fails
 */
export async function changePassword(
  touristId: string,
  oldPassword: string,
  newPassword: string
): Promise<void> {
  const tourist = getMockTouristById(touristId);
  
  if (!tourist) {
    throw new ProfileError('Tourist not found', 'NOT_FOUND');
  }

  // Validate password change
  const validation = validatePasswordChange(oldPassword, newPassword);
  if (!validation.isValid) {
    throw new ProfileError(validation.errors.join(', '), 'VALIDATION_ERROR');
  }

  // Verify old password
  if (!verifyPassword(oldPassword, tourist.password)) {
    throw new ProfileError('Current password is incorrect', 'INVALID_PASSWORD');
  }

  // Update password
  updateMockTourist(touristId, {
    password: hashPassword(newPassword),
  });
}

/**
 * Deletes a tourist's account
 * @param touristId - Tourist ID
 * @throws ProfileError if deletion fails
 */
export async function deleteAccount(touristId: string): Promise<void> {
  const tourist = getMockTouristById(touristId);
  
  if (!tourist) {
    throw new ProfileError('Tourist not found', 'NOT_FOUND');
  }

  // In a real implementation, we would:
  // 1. Cancel any pending bookings
  // 2. Anonymize or delete related data
  // 3. Send confirmation email

  const deleted = deleteMockTourist(touristId);
  
  if (!deleted) {
    throw new ProfileError('Failed to delete account', 'DELETE_FAILED');
  }
}

/**
 * Gets a tourist's full name
 * @param touristId - Tourist ID
 * @returns Full name string
 */
export async function getTouristFullName(touristId: string): Promise<string> {
  const tourist = getMockTouristById(touristId);
  
  if (!tourist) {
    throw new ProfileError('Tourist not found', 'NOT_FOUND');
  }

  return `${tourist.firstName} ${tourist.lastName}`;
}

/**
 * Updates tourist's preferred language
 * @param touristId - Tourist ID
 * @param language - Language code
 */
export async function updatePreferredLanguage(touristId: string, language: string): Promise<void> {
  const tourist = getMockTouristById(touristId);
  
  if (!tourist) {
    throw new ProfileError('Tourist not found', 'NOT_FOUND');
  }

  updateMockTourist(touristId, {
    preferredLanguage: language,
  });
}
