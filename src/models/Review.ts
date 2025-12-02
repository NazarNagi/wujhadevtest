/**
 * Review status types
 */
export type ReviewStatus = 'visible' | 'hidden' | 'deleted';

/**
 * Review report information
 */
export interface ReviewReport {
  /** Timestamp when review was reported */
  reportedAt: Date;
  /** User ID who reported the review */
  reportedBy: string;
  /** Reason for the report */
  reason: string;
}

/**
 * Review entity
 */
export interface Review {
  /** Unique identifier */
  id: string;
  /** ID of the tourist who wrote the review (required) */
  touristId: string;
  /** ID of the trip being reviewed (optional) */
  tripId?: string;
  /** ID of the guide being reviewed (optional) */
  guideId?: string;
  /** Rating (1-5) */
  rating: number;
  /** Review title */
  title: string;
  /** Review comment */
  comment: string;
  /** Review images */
  images: string[];
  /** Timestamp when review was created */
  createdAt: Date;
  /** Timestamp when review was last updated */
  updatedAt: Date;
  /** Guide's response to the review */
  guideResponse?: GuideResponse;
  /** Review status */
  status?: ReviewStatus;
  /** Whether the review is reported */
  isReported?: boolean;
  /** Report information */
  report?: ReviewReport;
  /** Timestamp when review was hidden */
  hiddenAt?: Date;
  /** Admin ID who hid the review */
  hiddenBy?: string;
  /** Reason for hiding */
  hiddenReason?: string;
  /** Timestamp when review was deleted */
  deletedAt?: Date;
  /** Admin ID who deleted the review */
  deletedBy?: string;
  /** Reason for deletion */
  deletionReason?: string;
}

/**
 * Guide response to a review
 */
export interface GuideResponse {
  comment: string;
  respondedAt: Date;
}
