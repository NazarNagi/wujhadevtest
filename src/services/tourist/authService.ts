/**
 * Authentication Service for Tourist
 * Handles registration, login, logout, password reset, and email verification
 */

import { Tourist } from '../../models/Tourist';
import { UserRole } from '../../types/enums';
import { RegisterDTO, AuthResult } from '../../types/dto';
import { touristRepository } from '../../db/repositories';
import { generateId, generateToken, hashPassword, verifyPassword } from '../../utils/generators';
import { validateRegistration } from '../shared/validationService';
import { sendWelcomeEmail, sendPasswordResetEmail, sendEmailVerificationEmail } from '../shared/emailService';
import { AUTH } from '../../config/constants';

// In-memory token stores for mock implementation
const resetTokens = new Map<string, string>(); // token -> touristId
const verificationTokens = new Map<string, string>(); // token -> touristId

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
  const existingTourist = await touristRepository.findByEmail(data.email);
  if (existingTourist) {
    throw new AuthError('Email already registered', 'EMAIL_EXISTS');
  }

  // Create new tourist in database
  const hashedPassword = hashPassword(data.password);
  const tourist = await touristRepository.create({
    email: data.email.toLowerCase(),
    phone: data.phone,
    password: hashedPassword,
    firstName: data.firstName,
    lastName: data.lastName,
    nationality: data.nationality,
    preferredLanguage: data.preferredLanguage || 'en',
  });

  // Send welcome email (async, don't wait)
  sendWelcomeEmail(tourist.email, tourist.firstName).catch(console.error);

  // Create verification token for mock flow
  const verificationToken = generateToken();
  verificationTokens.set(verificationToken, tourist.id);
  sendEmailVerificationEmail(tourist.email, verificationToken).catch(console.error);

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
  // Find tourist by email from database
  const tourist = await touristRepository.findByEmail(email);
  if (!tourist) {
    throw new AuthError('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  // Check account status
  if (tourist.accountStatus !== 'active') {
    throw new AuthError('Account is suspended or inactive', 'ACCOUNT_SUSPENDED');
  }

  // Verify password
  if (!verifyPassword(password, tourist.password)) {
    throw new AuthError('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  // Note: For development, we skip email verification check
  // In production, uncomment this:
  // if (!tourist.isEmailVerified) {
  //   throw new AuthError('Please verify your email before logging in', 'EMAIL_NOT_VERIFIED');
  // }

  // Generate auth token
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
  const tourist = await touristRepository.findById(touristId);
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
  const tourist = await touristRepository.findByEmail(email);
  
  // Always return success to prevent email enumeration
  if (!tourist) {
    console.log(`[AUTH] Password reset requested for non-existent email: ${email}`);
    return;
  }

  // Generate reset token
  const resetToken = generateToken();
  resetTokens.set(resetToken, tourist.id);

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
  const touristId = resetTokens.get(token);
  if (!touristId) {
    throw new AuthError('Invalid or expired token', 'INVALID_TOKEN');
  }

  const tourist = await touristRepository.findById(touristId);
  if (!tourist) {
    throw new AuthError('Tourist not found', 'NOT_FOUND');
  }

  const hashedPassword = hashPassword(newPassword);
  await touristRepository.updatePassword(touristId, hashedPassword);
  resetTokens.delete(token);
}

/**
 * Verifies email using verification token
 * @param token - Verification token
 * @throws AuthError if verification fails
 */
export async function verifyEmail(token: string): Promise<void> {
  const touristId = verificationTokens.get(token);
  if (!touristId) {
    throw new AuthError('Invalid or expired token', 'INVALID_TOKEN');
  }

  await touristRepository.verifyEmail(touristId);
  verificationTokens.delete(token);
}

/**
 * Resends email verification
 * @param email - Tourist email
 */
export async function resendVerificationEmail(email: string): Promise<void> {
  const tourist = await touristRepository.findByEmail(email);
  
  if (!tourist) {
    throw new AuthError('Tourist not found', 'NOT_FOUND');
  }

  if (tourist.isEmailVerified) {
    throw new AuthError('Email already verified', 'ALREADY_VERIFIED');
  }

  // Generate new verification token
  const verificationToken = generateToken();
  verificationTokens.set(verificationToken, tourist.id);

  // Send verification email
  await sendEmailVerificationEmail(tourist.email, verificationToken);
}
