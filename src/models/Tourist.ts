import { User } from './User';
import { PaymentMethod } from './PaymentMethod';

/**
 * Tourist entity - extends User with tourist-specific fields
 */
export interface Tourist extends User {
  /** Tourist's first name */
  firstName: string;
  /** Tourist's last name */
  lastName: string;
  /** Tourist's nationality */
  nationality?: string;
  /** Tourist's passport number (optional) */
  passportNumber?: string;
  /** Preferred language for communications */
  preferredLanguage: string;
  /** Saved payment methods */
  savedPaymentMethods: PaymentMethod[];
  /** Wishlist of trip IDs */
  wishlist: string[];
  /** Email verification status */
  isEmailVerified: boolean;
  /** Password reset token (if active) */
  resetPasswordToken?: string;
  /** Password reset token expiry */
  resetPasswordExpiry?: Date;
  /** Email verification token */
  emailVerificationToken?: string;
}
