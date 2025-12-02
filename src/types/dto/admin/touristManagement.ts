/**
 * Tourist Management DTOs
 */

import { TouristAccountStatus } from '../../../models/Tourist';

// Re-export from models for convenience
export type { TouristAccountStatus };

/**
 * Tourist list item for admin view
 */
export interface TouristListItem {
  /** Tourist ID */
  id: string;
  /** Tourist's first name */
  firstName: string;
  /** Tourist's last name */
  lastName: string;
  /** Tourist's email */
  email: string;
  /** Tourist's phone */
  phone: string;
  /** Tourist's nationality */
  nationality?: string;
  /** Account status */
  accountStatus: TouristAccountStatus;
  /** Email verification status */
  isEmailVerified: boolean;
  /** Account creation date */
  createdAt: Date;
  /** Last active date */
  lastActiveAt?: Date;
  /** Total bookings count */
  totalBookings: number;
}

/**
 * Detailed tourist information for admin view
 */
export interface TouristDetails extends TouristListItem {
  /** Preferred language */
  preferredLanguage: string;
  /** Passport number */
  passportNumber?: string;
  /** Wishlist count */
  wishlistCount: number;
  /** Saved payment methods count */
  savedPaymentMethodsCount: number;
  /** Last updated date */
  updatedAt: Date;
  /** Suspension information */
  suspendedAt?: Date;
  suspendedBy?: string;
  suspensionReason?: string;
  /** Deletion information */
  deletedAt?: Date;
  deletedBy?: string;
  deletionReason?: string;
}

/**
 * Tourist statistics for admin dashboard
 */
export interface TouristStats {
  /** Total number of tourists */
  total: number;
  /** Active tourists */
  active: number;
  /** Suspended tourists */
  suspended: number;
  /** Deleted tourists */
  deleted: number;
  /** Tourists registered today */
  registeredToday: number;
  /** Tourists registered this week */
  registeredThisWeek: number;
  /** Tourists registered this month */
  registeredThisMonth: number;
  /** Tourists with verified email */
  emailVerified: number;
}

/**
 * Filters for tourist list
 */
export interface TouristFilters {
  /** Filter by account status */
  status?: TouristAccountStatus;
  /** Filter by email verified */
  isEmailVerified?: boolean;
  /** Filter by nationality */
  nationality?: string;
  /** Search term (name or email) */
  search?: string;
  /** Sort by field */
  sortBy?: 'createdAt' | 'name' | 'lastActiveAt';
  /** Sort order */
  order?: 'asc' | 'desc';
  /** Page number */
  page?: number;
  /** Items per page */
  limit?: number;
}
