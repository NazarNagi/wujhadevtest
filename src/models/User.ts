import { UserRole } from '../types/enums';

/**
 * Base user interface for Tourist and Guide
 */
export interface User {
  /** Unique identifier */
  id: string;
  /** User email address */
  email: string;
  /** User phone number */
  phone: string;
  /** Hashed password */
  password: string;
  /** User role in the system */
  role: UserRole;
  /** Timestamp when user was created */
  createdAt: Date;
  /** Timestamp when user was last updated */
  updatedAt: Date;
}
