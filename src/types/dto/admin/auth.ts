/**
 * Admin Authentication DTOs
 */

/**
 * Admin authentication result
 */
export interface AdminAuthResult {
  /** Whether authentication was successful */
  success: boolean;
  /** Admin information (only present on success) */
  admin?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  };
  /** Authentication token */
  token: string;
  /** Whether this is the admin's first login */
  isFirstLogin: boolean;
  /** Error message (only present on failure) */
  error?: string;
}

/**
 * Admin login credentials
 */
export interface AdminLoginDTO {
  /** Admin email */
  email: string;
  /** Admin password */
  password: string;
}

/**
 * Admin password change DTO
 */
export interface AdminChangePasswordDTO {
  /** Current password */
  oldPassword: string;
  /** New password */
  newPassword: string;
}
