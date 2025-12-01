/**
 * Review Management Service for Guide
 * Handles viewing and responding to reviews
 */

import { Review } from '../../models/Review';
import { ReviewFilters, ReviewStats } from '../../types/dto/guide';
import { getMockGuideById, updateMockGuide } from '../../repositories/mockData/guides';
import {
  getMockReviewsByGuide,
  getMockReviewById,
  updateMockReview,
} from '../../repositories/mockData/stores';

/**
 * Custom error class for review management errors
 */
export class ReviewManagementError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'ReviewManagementError';
  }
}

/**
 * Gets all reviews for a guide
 * @param guideId - Guide ID
 * @param filters - Optional filters
 * @returns List of reviews
 */
export async function getMyReviews(guideId: string, filters?: ReviewFilters): Promise<Review[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new ReviewManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  let reviews = getMockReviewsByGuide(guideId);

  // Apply filters
  if (filters?.rating) {
    reviews = reviews.filter((r) => r.rating === filters.rating);
  }

  if (filters?.tripId) {
    reviews = reviews.filter((r) => r.tripId === filters.tripId);
  }

  // Sort by date descending
  reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || 10;
  const start = (page - 1) * limit;

  return reviews.slice(start, start + limit);
}

/**
 * Gets review statistics for a guide
 * @param guideId - Guide ID
 * @returns Review statistics
 */
export async function getReviewStats(guideId: string): Promise<ReviewStats> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new ReviewManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const reviews = getMockReviewsByGuide(guideId);

  // Calculate rating distribution
  const ratingDistribution = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  for (const review of reviews) {
    const rating = review.rating as 1 | 2 | 3 | 4 | 5;
    if (rating >= 1 && rating <= 5) {
      ratingDistribution[rating]++;
    }
  }

  // Calculate average rating
  const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;

  // Calculate response rate
  const reviewsWithResponse = reviews.filter((r) => r.guideResponse).length;
  const responseRate = reviews.length > 0 ? (reviewsWithResponse / reviews.length) * 100 : 0;

  return {
    totalReviews: reviews.length,
    averageRating: Math.round(averageRating * 10) / 10,
    ratingDistribution,
    responseRate: Math.round(responseRate),
  };
}

/**
 * Responds to a review
 * @param guideId - Guide ID
 * @param reviewId - Review ID
 * @param response - Response text
 * @returns Updated review
 */
export async function respondToReview(
  guideId: string,
  reviewId: string,
  response: string
): Promise<Review> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new ReviewManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const review = getMockReviewById(reviewId);
  if (!review) {
    throw new ReviewManagementError('Review not found', 'REVIEW_NOT_FOUND');
  }

  if (review.guideId !== guideId) {
    throw new ReviewManagementError('Unauthorized: This review is not for your service', 'UNAUTHORIZED');
  }

  if (review.guideResponse) {
    throw new ReviewManagementError('You have already responded to this review', 'ALREADY_RESPONDED');
  }

  if (!response.trim()) {
    throw new ReviewManagementError('Response cannot be empty', 'EMPTY_RESPONSE');
  }

  const updatedReview = updateMockReview(reviewId, {
    guideResponse: {
      comment: response.trim(),
      respondedAt: new Date(),
    },
  });

  if (!updatedReview) {
    throw new ReviewManagementError('Failed to respond to review', 'RESPONSE_FAILED');
  }

  return updatedReview;
}

/**
 * Updates a response to a review
 * @param guideId - Guide ID
 * @param reviewId - Review ID
 * @param response - New response text
 * @returns Updated review
 */
export async function updateReviewResponse(
  guideId: string,
  reviewId: string,
  response: string
): Promise<Review> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new ReviewManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const review = getMockReviewById(reviewId);
  if (!review) {
    throw new ReviewManagementError('Review not found', 'REVIEW_NOT_FOUND');
  }

  if (review.guideId !== guideId) {
    throw new ReviewManagementError('Unauthorized: This review is not for your service', 'UNAUTHORIZED');
  }

  if (!review.guideResponse) {
    throw new ReviewManagementError('No existing response to update', 'NO_RESPONSE');
  }

  if (!response.trim()) {
    throw new ReviewManagementError('Response cannot be empty', 'EMPTY_RESPONSE');
  }

  const updatedReview = updateMockReview(reviewId, {
    guideResponse: {
      comment: response.trim(),
      respondedAt: new Date(),
    },
  });

  if (!updatedReview) {
    throw new ReviewManagementError('Failed to update response', 'UPDATE_FAILED');
  }

  return updatedReview;
}

/**
 * Deletes a response to a review
 * @param guideId - Guide ID
 * @param reviewId - Review ID
 */
export async function deleteReviewResponse(guideId: string, reviewId: string): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new ReviewManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const review = getMockReviewById(reviewId);
  if (!review) {
    throw new ReviewManagementError('Review not found', 'REVIEW_NOT_FOUND');
  }

  if (review.guideId !== guideId) {
    throw new ReviewManagementError('Unauthorized: This review is not for your service', 'UNAUTHORIZED');
  }

  if (!review.guideResponse) {
    throw new ReviewManagementError('No response to delete', 'NO_RESPONSE');
  }

  updateMockReview(reviewId, {
    guideResponse: undefined,
  });
}

/**
 * Reports an inappropriate review
 * @param guideId - Guide ID
 * @param reviewId - Review ID
 * @param reason - Report reason
 */
export async function reportReview(guideId: string, reviewId: string, reason: string): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new ReviewManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const review = getMockReviewById(reviewId);
  if (!review) {
    throw new ReviewManagementError('Review not found', 'REVIEW_NOT_FOUND');
  }

  if (review.guideId !== guideId) {
    throw new ReviewManagementError('Unauthorized: This review is not for your service', 'UNAUTHORIZED');
  }

  if (!reason.trim()) {
    throw new ReviewManagementError('Report reason is required', 'EMPTY_REASON');
  }

  // In a real implementation, this would:
  // 1. Create a report record
  // 2. Notify admins
  // 3. Track the status

  console.log(`[REVIEW] Guide ${guideId} reported review ${reviewId}: ${reason}`);
}

/**
 * Updates guide's overall rating based on reviews
 * Called internally when reviews change
 */
export async function updateGuideRating(guideId: string): Promise<void> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    return;
  }

  const reviews = getMockReviewsByGuide(guideId);

  if (reviews.length === 0) {
    updateMockGuide(guideId, { rating: 0, reviewCount: 0 });
    return;
  }

  const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating = totalRating / reviews.length;

  updateMockGuide(guideId, {
    rating: Math.round(averageRating * 10) / 10,
    reviewCount: reviews.length,
  });
}
