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
}

/**
 * Guide response to a review
 */
export interface GuideResponse {
  comment: string;
  respondedAt: Date;
}
