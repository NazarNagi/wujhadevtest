/**
 * Review Moderation DTOs
 */

import { ReviewStatus, ReviewReport } from '../../../models/Review';

// Re-export from models for convenience
export type { ReviewStatus, ReviewReport };

/**
 * Admin review list item
 */
export interface AdminReviewListItem {
  /** Review ID */
  id: string;
  /** Tourist ID */
  touristId: string;
  /** Tourist name */
  touristName: string;
  /** Trip ID */
  tripId?: string;
  /** Trip title */
  tripTitle?: string;
  /** Guide ID */
  guideId?: string;
  /** Guide name */
  guideName?: string;
  /** Rating (1-5) */
  rating: number;
  /** Review title */
  title: string;
  /** Review status */
  status: ReviewStatus;
  /** Is reported */
  isReported: boolean;
  /** Created at */
  createdAt: Date;
}

/**
 * Detailed review information for admin view
 */
export interface AdminReviewDetails extends AdminReviewListItem {
  /** Review comment */
  comment: string;
  /** Review images */
  images: string[];
  /** Guide response */
  guideResponse?: {
    comment: string;
    respondedAt: Date;
  };
  /** Report information */
  report?: ReviewReport;
  /** Hidden information */
  hiddenAt?: Date;
  hiddenBy?: string;
  hiddenReason?: string;
  /** Deletion information */
  deletedAt?: Date;
  deletedBy?: string;
  deletionReason?: string;
  /** Last updated */
  updatedAt: Date;
}

/**
 * Reported review with report details
 */
export interface ReportedReview extends AdminReviewListItem {
  /** Report information */
  report: ReviewReport;
}

/**
 * Review statistics for admin dashboard
 */
export interface AdminReviewStats {
  /** Total reviews */
  total: number;
  /** Visible reviews */
  visible: number;
  /** Hidden reviews */
  hidden: number;
  /** Deleted reviews */
  deleted: number;
  /** Reported reviews (pending moderation) */
  reported: number;
  /** Reviews today */
  today: number;
  /** Reviews this week */
  thisWeek: number;
  /** Reviews this month */
  thisMonth: number;
  /** Average rating across all reviews */
  averageRating: number;
}

/**
 * Filters for review moderation list
 */
export interface ReviewModerationFilters {
  /** Filter by review status */
  status?: ReviewStatus;
  /** Filter by reported reviews */
  isReported?: boolean;
  /** Filter by guide ID */
  guideId?: string;
  /** Filter by tourist ID */
  touristId?: string;
  /** Filter by trip ID */
  tripId?: string;
  /** Filter by minimum rating */
  minRating?: number;
  /** Filter by maximum rating */
  maxRating?: number;
  /** Filter by date range start */
  fromDate?: Date;
  /** Filter by date range end */
  toDate?: Date;
  /** Search term (title or comment) */
  search?: string;
  /** Sort by field */
  sortBy?: 'createdAt' | 'rating' | 'reportedAt';
  /** Sort order */
  order?: 'asc' | 'desc';
  /** Page number */
  page?: number;
  /** Items per page */
  limit?: number;
}
