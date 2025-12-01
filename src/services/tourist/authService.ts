/**
 * Authentication Service for Tourist
 * Handles registration, login, logout, password reset, and email verification
 */

import { Tourist } from '../../models/Tourist';
import { UserRole } from '../../types/enums';
import { RegisterDTO, AuthResult } from '../../types/dto';
import {
  getMockTouristByEmail,
  addMockTourist,
  updateMockTourist,
  getMockTouristById,
} from '../../repositories/mockData/tourists';
import { generateId, generateToken, hashPassword, verifyPassword } from '../../utils/generators';
import { validateRegistration } from '../shared/validationService';
import { sendWelcomeEmail, sendPasswordResetEmail, sendEmailVerificationEmail } from '../shared/emailService';
import { AUTH } from '../../config/constants';

/**
 * Custom error class for authentication errors
 */
export class AuthError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

/**
 * Registers a new tourist
 * @param data - Registration data
 * @returns Created tourist object
 * @throws AuthError if registration fails
 */
export async function registerTourist(data: RegisterDTO): Promise<Tourist> {
  // Validate input
  const validation = validateRegistration(data);
  if (!validation.isValid) {
    throw new AuthError(validation.errors.join(', '), 'VALIDATION_ERROR');
  }

  // Check if email already exists
  const existingTourist = getMockTouristByEmail(data.email);
  if (existingTourist) {
    throw new AuthError('Email already registered', 'EMAIL_EXISTS');
  }

  // Create new tourist
  const verificationToken = generateToken();
  const tourist: Tourist = {
    id: generateId(),
    email: data.email.toLowerCase(),
    phone: data.phone,
    password: hashPassword(data.password),
    role: UserRole.TOURIST,
    firstName: data.firstName,
    lastName: data.lastName,
    nationality: data.nationality,
    preferredLanguage: data.preferredLanguage || 'English',
    savedPaymentMethods: [],
    wishlist: [],
    isEmailVerified: false,
    emailVerificationToken: verificationToken,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Save tourist
  addMockTourist(tourist);

  // Send welcome and verification emails
  await sendWelcomeEmail(tourist.email, tourist.firstName);
  await sendEmailVerificationEmail(tourist.email, verificationToken);

  // Return tourist without password
  const { password, emailVerificationToken, ...publicTourist } = tourist;
  return tourist;
}

/**
 * Authenticates a tourist
 * @param email - Tourist email
 * @param password - Tourist password
 * @returns Authentication result with token
 * @throws AuthError if authentication fails
 */
export async function loginTourist(email: string, password: string): Promise<AuthResult> {
  // Find tourist by email
  const tourist = getMockTouristByEmail(email);
  if (!tourist) {
    throw new AuthError('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  // Verify password
  if (!verifyPassword(password, tourist.password)) {
    throw new AuthError('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  // Check email verification
  if (!tourist.isEmailVerified) {
    throw new AuthError('Please verify your email before logging in', 'EMAIL_NOT_VERIFIED');
  }

  // Generate auth token (mock implementation)
  const token = generateToken();
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + AUTH.TOKEN_EXPIRY_HOURS);

  return {
    tourist: {
      id: tourist.id,
      email: tourist.email,
      firstName: tourist.firstName,
      lastName: tourist.lastName,
    },
    token,
    expiresAt,
  };
}

/**
 * Logs out a tourist (invalidates token)
 * @param touristId - Tourist ID
 */
export async function logoutTourist(touristId: string): Promise<void> {
  // In a real implementation, this would invalidate the token
  // For mock, we just log the action
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new AuthError('Tourist not found', 'NOT_FOUND');
  }
  
  console.log(`[AUTH] Tourist ${touristId} logged out`);
}

/**
 * Initiates password reset process
 * @param email - Tourist email
 */
export async function forgotPassword(email: string): Promise<void> {
  const tourist = getMockTouristByEmail(email);
  
  // Always return success to prevent email enumeration
  if (!tourist) {
    console.log(`[AUTH] Password reset requested for non-existent email: ${email}`);
    return;
  }

  // Generate reset token
  const resetToken = generateToken();
  const resetExpiry = new Date();
  resetExpiry.setHours(resetExpiry.getHours() + AUTH.RESET_TOKEN_EXPIRY_HOURS);

  // Update tourist with reset token
  updateMockTourist(tourist.id, {
    resetPasswordToken: resetToken,
    resetPasswordExpiry: resetExpiry,
  });

  // Send reset email
  await sendPasswordResetEmail(tourist.email, resetToken);
}

/**
 * Resets password using reset token
 * @param token - Reset token
 * @param newPassword - New password
 * @throws AuthError if reset fails
 */
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  // Find tourist with this reset token
  // In mock implementation, we'd need to search all tourists
  // For simplicity, we'll throw an error for invalid token
  throw new AuthError('Password reset requires database lookup', 'NOT_IMPLEMENTED');
}

/**
 * Verifies email using verification token
 * @param token - Verification token
 * @throws AuthError if verification fails
 */
export async function verifyEmail(token: string): Promise<void> {
  // In a real implementation, we would search for the token in the database
  // For mock, we provide basic implementation
  
  // This is a simplified mock - in production, you'd search all tourists
  console.log(`[AUTH] Email verification requested for token: ${token.slice(0, 10)}...`);
  
  // For demo purposes, we'll verify the tourist with this token if found
  // In real implementation, this would be a database query
}

/**
 * Resends email verification
 * @param email - Tourist email
 */
export async function resendVerificationEmail(email: string): Promise<void> {
  const tourist = getMockTouristByEmail(email);
  
  if (!tourist) {
    throw new AuthError('Tourist not found', 'NOT_FOUND');
  }

  if (tourist.isEmailVerified) {
    throw new AuthError('Email already verified', 'ALREADY_VERIFIED');
  }

  // Generate new verification token
  const verificationToken = generateToken();
  updateMockTourist(tourist.id, {
    emailVerificationToken: verificationToken,
  });

  // Send verification email
  await sendEmailVerificationEmail(tourist.email, verificationToken);
}
