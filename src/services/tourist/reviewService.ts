/**
 * Review Service
 * Handles review management for registered tourists only
 */

import { Review } from '../../models/Review';
import { CreateReviewDTO, UpdateReviewDTO, PaginatedResult } from '../../types/dto';
import {
  getMockReviewById,
  getMockReviewsByTourist,
  getMockReviewsByTrip,
  getMockReviewsByGuide,
  addMockReview,
  updateMockReview,
  deleteMockReview,
} from '../../repositories/mockData/stores';
import { getMockTouristById } from '../../repositories/mockData/tourists';
import { getMockTripById } from '../../repositories/mockData/trips';
import { getMockGuideById } from '../../repositories/mockData/guides';
import { getMockBookingsByTourist } from '../../repositories/mockData/bookings';
import { generateId } from '../../utils/generators';
import { validateReview } from '../shared/validationService';
import { BookingStatus } from '../../types/enums';
import { PAGINATION, REVIEW } from '../../config/constants';

/**
 * Custom error class for review errors
 */
export class ReviewError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'ReviewError';
  }
}

/**
 * Creates a new review (registered tourists only)
 * @param touristId - Tourist ID
 * @param data - Review data
 * @returns Created review
 * @throws ReviewError if creation fails
 */
export async function createReview(touristId: string, data: CreateReviewDTO): Promise<Review> {
  // Verify tourist exists
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new ReviewError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  // Validate review data
  const validation = validateReview(data);
  if (!validation.isValid) {
    throw new ReviewError(validation.errors.join(', '), 'VALIDATION_ERROR');
  }

  // Verify tourist has completed a booking for this trip/guide
  const bookings = getMockBookingsByTourist(touristId);
  const hasCompletedBooking = bookings.some((booking) => {
    if (booking.status !== BookingStatus.COMPLETED) return false;
    if (data.tripId && booking.tripId === data.tripId) return true;
    if (data.guideId && booking.guideId === data.guideId) return true;
    return false;
  });

  if (!hasCompletedBooking) {
    throw new ReviewError(
      'You can only review trips or guides after completing a booking',
      'NO_COMPLETED_BOOKING'
    );
  }

  // Check for existing review
  const existingReviews = getMockReviewsByTourist(touristId);
  const alreadyReviewed = existingReviews.some((review) => {
    if (data.tripId && review.tripId === data.tripId) return true;
    if (data.guideId && !data.tripId && review.guideId === data.guideId && !review.tripId) return true;
    return false;
  });

  if (alreadyReviewed) {
    throw new ReviewError('You have already reviewed this trip/guide', 'ALREADY_REVIEWED');
  }

  // Verify trip/guide exists
  if (data.tripId) {
    const trip = getMockTripById(data.tripId);
    if (!trip) {
      throw new ReviewError('Trip not found', 'TRIP_NOT_FOUND');
    }
  }

  if (data.guideId) {
    const guide = getMockGuideById(data.guideId);
    if (!guide) {
      throw new ReviewError('Guide not found', 'GUIDE_NOT_FOUND');
    }
  }

  // Validate images count
  if (data.images && data.images.length > REVIEW.MAX_IMAGES) {
    throw new ReviewError(`Maximum ${REVIEW.MAX_IMAGES} images allowed`, 'TOO_MANY_IMAGES');
  }

  // Create review
  const review: Review = {
    id: generateId(),
    touristId,
    tripId: data.tripId,
    guideId: data.guideId,
    rating: data.rating,
    title: data.title,
    comment: data.comment,
    images: data.images || [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  addMockReview(review);

  return review;
}

/**
 * Updates an existing review
 * @param touristId - Tourist ID
 * @param reviewId - Review ID
 * @param data - Update data
 * @returns Updated review
 * @throws ReviewError if update fails
 */
export async function updateReview(
  touristId: string,
  reviewId: string,
  data: UpdateReviewDTO
): Promise<Review> {
  const review = getMockReviewById(reviewId);
  if (!review) {
    throw new ReviewError('Review not found', 'NOT_FOUND');
  }

  // Verify ownership
  if (review.touristId !== touristId) {
    throw new ReviewError('Unauthorized access to review', 'UNAUTHORIZED');
  }

  // Validate rating if provided
  if (data.rating !== undefined && (data.rating < REVIEW.MIN_RATING || data.rating > REVIEW.MAX_RATING)) {
    throw new ReviewError(`Rating must be between ${REVIEW.MIN_RATING} and ${REVIEW.MAX_RATING}`, 'INVALID_RATING');
  }

  // Validate comment length if provided
  if (data.comment && data.comment.length > REVIEW.MAX_COMMENT_LENGTH) {
    throw new ReviewError(`Comment must be less than ${REVIEW.MAX_COMMENT_LENGTH} characters`, 'COMMENT_TOO_LONG');
  }

  // Validate images count if provided
  if (data.images && data.images.length > REVIEW.MAX_IMAGES) {
    throw new ReviewError(`Maximum ${REVIEW.MAX_IMAGES} images allowed`, 'TOO_MANY_IMAGES');
  }

  // Update review
  const updatedReview = updateMockReview(reviewId, {
    rating: data.rating ?? review.rating,
    title: data.title ?? review.title,
    comment: data.comment ?? review.comment,
    images: data.images ?? review.images,
  });

  if (!updatedReview) {
    throw new ReviewError('Failed to update review', 'UPDATE_FAILED');
  }

  return updatedReview;
}

/**
 * Deletes a review
 * @param touristId - Tourist ID
 * @param reviewId - Review ID
 * @throws ReviewError if deletion fails
 */
export async function deleteReview(touristId: string, reviewId: string): Promise<void> {
  const review = getMockReviewById(reviewId);
  if (!review) {
    throw new ReviewError('Review not found', 'NOT_FOUND');
  }

  // Verify ownership
  if (review.touristId !== touristId) {
    throw new ReviewError('Unauthorized access to review', 'UNAUTHORIZED');
  }

  const deleted = deleteMockReview(reviewId);
  if (!deleted) {
    throw new ReviewError('Failed to delete review', 'DELETE_FAILED');
  }
}

/**
 * Gets all reviews by a tourist
 * @param touristId - Tourist ID
 * @returns List of reviews
 */
export async function getMyReviews(touristId: string): Promise<Review[]> {
  const reviews = getMockReviewsByTourist(touristId);
  // Sort by creation date (most recent first)
  return reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Gets all reviews for a trip (paginated)
 * @param tripId - Trip ID
 * @param page - Page number
 * @param limit - Items per page
 * @returns Paginated reviews
 */
export async function getTripReviews(
  tripId: string,
  page: number = 1,
  limit: number = PAGINATION.DEFAULT_LIMIT
): Promise<PaginatedResult<Review>> {
  let reviews = getMockReviewsByTrip(tripId);
  
  // Sort by creation date (most recent first)
  reviews = reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const total = reviews.length;
  const totalPages = Math.ceil(total / limit);
  const startIndex = (page - 1) * limit;
  const paginatedReviews = reviews.slice(startIndex, startIndex + limit);

  return {
    data: paginatedReviews,
    total,
    page,
    limit,
    totalPages,
  };
}

/**
 * Gets all reviews for a guide (paginated)
 * @param guideId - Guide ID
 * @param page - Page number
 * @param limit - Items per page
 * @returns Paginated reviews
 */
export async function getGuideReviews(
  guideId: string,
  page: number = 1,
  limit: number = PAGINATION.DEFAULT_LIMIT
): Promise<PaginatedResult<Review>> {
  let reviews = getMockReviewsByGuide(guideId);
  
  // Sort by creation date (most recent first)
  reviews = reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const total = reviews.length;
  const totalPages = Math.ceil(total / limit);
  const startIndex = (page - 1) * limit;
  const paginatedReviews = reviews.slice(startIndex, startIndex + limit);

  return {
    data: paginatedReviews,
    total,
    page,
    limit,
    totalPages,
  };
}

/**
 * Gets the average rating for a trip
 * @param tripId - Trip ID
 * @returns Average rating and count
 */
export async function getTripAverageRating(tripId: string): Promise<{ average: number; count: number }> {
  const reviews = getMockReviewsByTrip(tripId);
  
  if (reviews.length === 0) {
    return { average: 0, count: 0 };
  }

  const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
  const average = Math.round((sum / reviews.length) * 10) / 10; // Round to 1 decimal

  return { average, count: reviews.length };
}

/**
 * Gets the average rating for a guide
 * @param guideId - Guide ID
 * @returns Average rating and count
 */
export async function getGuideAverageRating(guideId: string): Promise<{ average: number; count: number }> {
  const reviews = getMockReviewsByGuide(guideId);
  
  if (reviews.length === 0) {
    return { average: 0, count: 0 };
  }

  const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
  const average = Math.round((sum / reviews.length) * 10) / 10; // Round to 1 decimal

  return { average, count: reviews.length };
}
