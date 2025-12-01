/**
 * Admin Model
 * Represents an admin user in the system
 */

/**
 * Admin role types
 */
export type AdminRole = 'super_admin';

/**
 * Admin entity
 */
export interface Admin {
  /** Unique identifier */
  id: string;
  /** Admin email address */
  email: string;
  /** Hashed password */
  passwordHash: string;
  /** Admin first name */
  firstName: string;
  /** Admin last name */
  lastName: string;
  /** Admin role */
  role: AdminRole;
  /** Whether the admin account is active */
  isActive: boolean;
  /** Last login timestamp */
  lastLoginAt?: Date;
  /** Account creation timestamp */
  createdAt: Date;
  /** Last update timestamp */
  updatedAt: Date;
}

/**
 * Admin session information
 */
export interface AdminSession {
  /** Admin ID */
  adminId: string;
  /** Session token */
  token: string;
  /** Session creation timestamp */
  createdAt: Date;
  /** Session expiry timestamp */
  expiresAt: Date;
  /** Whether the session is active */
  isActive: boolean;
}
