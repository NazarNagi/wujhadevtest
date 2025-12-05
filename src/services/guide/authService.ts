/**
 * Authentication Service for Guide
 * Handles registration, login, logout, password reset, and email verification
 */

import { Guide, VerificationStatus } from '../../models/Guide';
import { UserRole } from '../../types/enums';
import { GuideRegistrationDTO, GuideAuthResult } from '../../types/dto/guide';
import {
  getMockGuideByEmail,
  addMockGuide,
  updateMockGuide,
  getMockGuideById,
} from '../../repositories/mockData/guides';
import {
  addMockGuideEarnings,
  addMockAvailabilitySchedule,
} from '../../repositories/mockData/guideStores';
import { generateId, generateToken, hashPassword, verifyPassword } from '../../utils/generators';
import { sendWelcomeEmail, sendPasswordResetEmail, sendEmailVerificationEmail } from '../shared/emailService';
import { AUTH, PLATFORM } from '../../config/constants';
import { isValidEmail, isValidPhone, isValidPassword, isNonEmptyString } from '../../utils/validators';
import { Currency } from '../../types/enums';

// In-memory token stores for mock implementation
const resetTokens = new Map<string, string>(); // token -> guideId
const verificationTokens = new Map<string, string>(); // token -> guideId

/**
 * Custom error class for guide authentication errors
 */
export class GuideAuthError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'GuideAuthError';
  }
}

/**
 * Validates guide registration data
 */
function validateGuideRegistration(data: GuideRegistrationDTO): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!isValidEmail(data.email)) {
    errors.push('Invalid email format');
  }

  if (!isValidPhone(data.phone)) {
    errors.push('Invalid phone number format');
  }

  if (!isValidPassword(data.password)) {
    errors.push('Password must be at least 8 characters with uppercase, lowercase, and number');
  }

  if (!isNonEmptyString(data.firstName)) {
    errors.push('First name is required');
  }

  if (!isNonEmptyString(data.lastName)) {
    errors.push('Last name is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Registers a new guide
 * @param data - Registration data
 * @returns Created guide object
 * @throws GuideAuthError if registration fails
 */
export async function registerGuide(data: GuideRegistrationDTO): Promise<Guide> {
  // Validate input
  const validation = validateGuideRegistration(data);
  if (!validation.isValid) {
    throw new GuideAuthError(validation.errors.join(', '), 'VALIDATION_ERROR');
  }

  // Check if email already exists
  const existingGuide = getMockGuideByEmail(data.email);
  if (existingGuide) {
    throw new GuideAuthError('Email already registered', 'EMAIL_EXISTS');
  }

  // Create default available hours
  const defaultAvailableHours = {
    sunday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
    monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
    tuesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
    wednesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
    thursday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
    friday: { isAvailable: false, slots: [] },
    saturday: { isAvailable: true, slots: [{ start: '10:00', end: '16:00' }] },
  };

  // Create new guide
  const verificationToken = generateToken();
  const guide: Guide = {
    id: generateId(),
    email: data.email.toLowerCase(),
    phone: data.phone,
    password: hashPassword(data.password),
    role: UserRole.GUIDE,
    firstName: data.firstName,
    lastName: data.lastName,
    bio: data.bio || '',
    languages: data.languages || ['English'],
    specialties: data.specialties || [],
    hourlyRate: data.hourlyRate || 100,
    rating: 0,
    isVerified: false,
    verificationStatus: VerificationStatus.PENDING,
    availableHours: defaultAvailableHours,
    completedTours: 0,
    reviewCount: 0,
    isEmailVerified: false,
    emailVerificationToken: verificationToken,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Save guide
  addMockGuide(guide);

  // Initialize earnings record
  addMockGuideEarnings({
    guideId: guide.id,
    totalEarnings: 0,
    pendingEarnings: 0,
    availableBalance: 0,
    totalWithdrawn: 0,
    platformFeePercentage: PLATFORM.PLATFORM_FEE_PERCENTAGE,
    currency: Currency.SAR,
  });

  // Initialize availability schedule
  addMockAvailabilitySchedule({
    guideId: guide.id,
    weeklySchedule: {
      sunday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
      monday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
      tuesday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
      wednesday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
      thursday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
      friday: { isAvailable: false, slots: [] },
      saturday: { isAvailable: true, slots: [{ startTime: '10:00', endTime: '16:00' }] },
    },
    blockedDates: [],
    customAvailability: [],
  });

  // Send welcome and verification emails
  await sendWelcomeEmail(guide.email, guide.firstName);
  await sendEmailVerificationEmail(guide.email, verificationToken);

  // Track verification token for mock flow
  verificationTokens.set(verificationToken, guide.id);

  return guide;
}

/**
 * Authenticates a guide
 * @param email - Guide email
 * @param password - Guide password
 * @returns Authentication result with token
 * @throws GuideAuthError if authentication fails
 */
export async function loginGuide(email: string, password: string): Promise<GuideAuthResult> {
  // Find guide by email
  const guide = getMockGuideByEmail(email);
  if (!guide) {
    throw new GuideAuthError('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  // Verify password
  if (!verifyPassword(password, guide.password)) {
    throw new GuideAuthError('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  // Check email verification
  if (!guide.isEmailVerified) {
    throw new GuideAuthError('Please verify your email before logging in', 'EMAIL_NOT_VERIFIED');
  }

  // Generate auth token (mock implementation)
  const token = generateToken();
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + AUTH.TOKEN_EXPIRY_HOURS);

  return {
    guide: {
      id: guide.id,
      email: guide.email,
      firstName: guide.firstName,
      lastName: guide.lastName,
    },
    token,
    expiresAt,
  };
}

/**
 * Logs out a guide (invalidates token)
 * @param guideId - Guide ID
 */
export async function logoutGuide(guideId: string): Promise<void> {
  // In a real implementation, this would invalidate the token
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideAuthError('Guide not found', 'NOT_FOUND');
  }

  console.log(`[AUTH] Guide ${guideId} logged out`);
}

/**
 * Initiates password reset process for guide
 * @param email - Guide email
 */
export async function forgotPassword(email: string): Promise<void> {
  const guide = getMockGuideByEmail(email);

  // Always return success to prevent email enumeration
  if (!guide) {
    console.log(`[AUTH] Password reset requested for non-existent guide email: ${email}`);
    return;
  }

  // Generate reset token
  const resetToken = generateToken();
  resetTokens.set(resetToken, guide.id);

  // Send reset email
  await sendPasswordResetEmail(guide.email, resetToken);
}

/**
 * Resets password using reset token
 * @param token - Reset token
 * @param newPassword - New password
 * @throws GuideAuthError if reset fails
 */
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  const guideId = resetTokens.get(token);
  if (!guideId) {
    throw new GuideAuthError('Invalid or expired token', 'INVALID_TOKEN');
  }

  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideAuthError('Guide not found', 'NOT_FOUND');
  }

  const hashed = hashPassword(newPassword);
  updateMockGuide(guideId, { password: hashed, resetPasswordToken: undefined, resetPasswordExpiry: undefined });
  resetTokens.delete(token);
}

/**
 * Verifies email using verification token
 * @param token - Verification token
 * @throws GuideAuthError if verification fails
 */
export async function verifyEmail(token: string): Promise<void> {
  const guideId = verificationTokens.get(token);
  if (!guideId) {
    throw new GuideAuthError('Invalid or expired token', 'INVALID_TOKEN');
  }

  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new GuideAuthError('Guide not found', 'NOT_FOUND');
  }

  updateMockGuide(guideId, { isEmailVerified: true, emailVerificationToken: undefined });
  verificationTokens.delete(token);
}

/**
 * Resends email verification
 */
export async function resendVerificationEmail(email: string): Promise<void> {
  const guide = getMockGuideByEmail(email);
  if (!guide) {
    throw new GuideAuthError('Guide not found', 'NOT_FOUND');
  }

  if (guide.isEmailVerified) {
    throw new GuideAuthError('Email already verified', 'ALREADY_VERIFIED');
  }

  const verificationToken = generateToken();
  verificationTokens.set(verificationToken, guide.id);
  updateMockGuide(guide.id, { emailVerificationToken: verificationToken });
  await sendEmailVerificationEmail(guide.email, verificationToken);
}
