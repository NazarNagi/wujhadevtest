/**
 * Guide Management DTOs
 */

import { VerificationStatus, GuideAccountStatus } from '../../../models/Guide';

// Re-export from models for convenience
export type { GuideAccountStatus };

/**
 * Guide list item for admin management view
 */
export interface GuideListItem {
  /** Guide ID */
  id: string;
  /** Guide's first name */
  firstName: string;
  /** Guide's last name */
  lastName: string;
  /** Guide's email */
  email: string;
  /** Guide's phone */
  phone: string;
  /** Account status */
  accountStatus: GuideAccountStatus;
  /** Verification status */
  verificationStatus: VerificationStatus;
  /** Whether the guide is verified */
  isVerified: boolean;
  /** Guide's rating */
  rating: number;
  /** Number of completed tours */
  completedTours: number;
  /** Account creation date */
  createdAt: Date;
}

/**
 * Detailed guide information for admin view
 */
export interface AdminGuideDetails extends GuideListItem {
  /** Guide's biography */
  bio: string;
  /** Languages the guide speaks */
  languages: string[];
  /** Guide's specialties */
  specialties: string[];
  /** Hourly rate in SAR */
  hourlyRate: number;
  /** Total review count */
  reviewCount: number;
  /** Profile image URL */
  profileImage?: string;
  /** IBAN for payments */
  iban?: string;
  /** Email verification status */
  isEmailVerified: boolean;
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
 * Guide performance metrics
 */
export interface GuidePerformance {
  /** Guide ID */
  guideId: string;
  /** Total completed tours */
  totalTours: number;
  /** Total bookings */
  totalBookings: number;
  /** Cancelled bookings */
  cancelledBookings: number;
  /** Average rating */
  averageRating: number;
  /** Total reviews */
  totalReviews: number;
  /** Total earnings */
  totalEarnings: number;
  /** Earnings this month */
  earningsThisMonth: number;
  /** Response rate (%) */
  responseRate: number;
  /** Average response time (hours) */
  averageResponseTime: number;
}

/**
 * Guide statistics for admin dashboard
 */
export interface GuideStats {
  /** Total number of guides */
  total: number;
  /** Active guides */
  active: number;
  /** Suspended guides */
  suspended: number;
  /** Deleted guides */
  deleted: number;
  /** Verified guides */
  verified: number;
  /** Pending verification */
  pendingVerification: number;
  /** Registered this month */
  registeredThisMonth: number;
  /** Average rating across all guides */
  averageRating: number;
}

/**
 * Filters for guide management list
 */
export interface GuideManagementFilters {
  /** Filter by account status */
  status?: GuideAccountStatus;
  /** Filter by verification status */
  verificationStatus?: VerificationStatus;
  /** Filter by verified */
  isVerified?: boolean;
  /** Filter by minimum rating */
  minRating?: number;
  /** Search term (name or email) */
  search?: string;
  /** Sort by field */
  sortBy?: 'createdAt' | 'name' | 'rating' | 'completedTours';
  /** Sort order */
  order?: 'asc' | 'desc';
  /** Page number */
  page?: number;
  /** Items per page */
  limit?: number;
}
