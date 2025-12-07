/**
 * Admin Authentication Service
 * Handles admin login, logout, session management, and password changes
 */

import * as bcrypt from 'bcrypt';
import { AdminSession } from '../../models/Admin';
import { AdminAuthResult } from '../../types/dto/admin/auth';
import { adminRepository } from '../../db/repositories';
// Keep mock imports for session/audit functions that aren't migrated yet
import {
  getMockAdminByEmail,
  updateMockAdmin,
  addMockAdminSession,
  invalidateMockAdminSession,
  getMockAdminSessionByAdminId,
  hasAdminLoggedInBefore,
  markAdminFirstLogin,
  activateAuditLogging as activateAuditLoggingStore,
} from '../../repositories/mockData/admins';
import { addMockAuditLog } from '../../repositories/mockData/auditLogs';
import { generateToken } from '../../utils/generators';
import { ADMIN_CONFIG } from '../../config/constants';

const BCRYPT_SALT_ROUNDS = 10;

/**
 * Custom error class for admin authentication errors
 */
export class AdminAuthError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'AdminAuthError';
  }
}

/**
 * Admin login - validates credentials and creates session
 * On FIRST login ever, triggers audit logging activation
 * @param email - Admin email
 * @param password - Admin password
 * @returns AdminAuthResult with session token
 */
export async function loginAdmin(email: string, password: string): Promise<AdminAuthResult> {
  // Find admin by email from database
  const admin = await adminRepository.findByEmail(email);
  if (!admin) {
    return {
      success: false,
      token: '',
      isFirstLogin: false,
      error: 'Invalid email or password',
    };
  }

  // Check if account is active
  if (!admin.isActive) {
    return {
      success: false,
      token: '',
      isFirstLogin: false,
      error: 'Account is deactivated',
    };
  }

  // Verify password using bcrypt
  const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
  if (!isValidPassword) {
    return {
      success: false,
      token: '',
      isFirstLogin: false,
      error: 'Invalid email or password',
    };
  }

  // Check if this is first login
  const isFirstLogin = !hasAdminLoggedInBefore(admin.id);

  // Generate session token
  const token = generateToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ADMIN_CONFIG.SESSION_TIMEOUT_MINUTES * 60 * 1000);

  // Create session
  addMockAdminSession({
    adminId: admin.id,
    token,
    createdAt: now,
    expiresAt,
    isActive: true,
  });

  // Update last login time
  updateMockAdmin(admin.id, { lastLoginAt: now });

  // If first login, activate audit logging
  if (isFirstLogin) {
    markAdminFirstLogin(admin.id);
    activateAuditLoggingStore();

    // Log first login event
    addMockAuditLog({
      adminId: admin.id,
      adminEmail: admin.email,
      action: 'admin_first_login',
      targetType: 'admin',
      targetId: admin.id,
      newValue: { activatedAuditLogging: true },
    });
  }

  // Log login event
  addMockAuditLog({
    adminId: admin.id,
    adminEmail: admin.email,
    action: 'admin_login',
    targetType: 'admin',
    targetId: admin.id,
  });

  return {
    success: true,
    admin: {
      id: admin.id,
      email: admin.email,
      firstName: admin.firstName,
      lastName: admin.lastName,
      role: admin.role,
    },
    token,
    isFirstLogin,
  };
}

/**
 * Admin logout - invalidates session
 * @param adminId - Admin ID
 */
export async function logoutAdmin(adminId: string): Promise<void> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new AdminAuthError('Admin not found', 'NOT_FOUND');
  }

  // Invalidate session
  invalidateMockAdminSession(adminId);

  // Log logout event
  addMockAuditLog({
    adminId: admin.id,
    adminEmail: admin.email,
    action: 'admin_logout',
    targetType: 'admin',
    targetId: admin.id,
  });

  console.log(`[AUTH] Admin ${adminId} logged out`);
}

/**
 * Get current admin session
 * @param adminId - Admin ID
 * @returns AdminSession
 */
export async function getAdminSession(adminId: string): Promise<AdminSession> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new AdminAuthError('Admin not found', 'NOT_FOUND');
  }

  const session = getMockAdminSessionByAdminId(adminId);
  if (!session || !session.isActive) {
    throw new AdminAuthError('No active session found', 'NO_SESSION');
  }

  // Check if session has expired
  if (new Date() > session.expiresAt) {
    invalidateMockAdminSession(adminId);
    throw new AdminAuthError('Session has expired', 'SESSION_EXPIRED');
  }

  return {
    adminId: session.adminId,
    token: session.token,
    createdAt: session.createdAt,
    expiresAt: session.expiresAt,
    isActive: session.isActive,
  };
}

/**
 * Change admin password
 * @param adminId - Admin ID
 * @param oldPassword - Current password
 * @param newPassword - New password
 */
export async function changeAdminPassword(
  adminId: string,
  oldPassword: string,
  newPassword: string
): Promise<void> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new AdminAuthError('Admin not found', 'NOT_FOUND');
  }

  // Verify old password
  const isValidPassword = await bcrypt.compare(oldPassword, admin.passwordHash);
  if (!isValidPassword) {
    throw new AdminAuthError('Current password is incorrect', 'INVALID_PASSWORD');
  }

  // Validate new password
  if (newPassword.length < ADMIN_CONFIG.PASSWORD_MIN_LENGTH) {
    throw new AdminAuthError(
      `Password must be at least ${ADMIN_CONFIG.PASSWORD_MIN_LENGTH} characters`,
      'WEAK_PASSWORD'
    );
  }

  // Hash and update password
  const newPasswordHash = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);
  updateMockAdmin(adminId, { passwordHash: newPasswordHash });

  console.log(`[AUTH] Admin ${adminId} changed password`);
}

/**
 * Check if this is admin's first login (for audit activation)
 * @param adminId - Admin ID
 * @returns boolean indicating if this is first login
 */
export async function isFirstLogin(adminId: string): Promise<boolean> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new AdminAuthError('Admin not found', 'NOT_FOUND');
  }

  return !hasAdminLoggedInBefore(adminId);
}
