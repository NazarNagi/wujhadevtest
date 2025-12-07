/**
 * Review Moderation Service
 * Handles admin operations for moderating reviews
 */

import { Review, ReviewStatus } from '../../models/Review';
import {
  AdminReviewListItem,
  AdminReviewDetails,
  ReportedReview,
  AdminReviewStats,
  ReviewModerationFilters,
} from '../../types/dto/admin/reviewModeration';
import { PaginatedResult } from '../../types/dto';
import {
  getMockReviews,
  getMockReviewById,
  updateMockReview,
  deleteMockReview,
} from '../../repositories/mockData/stores';
import { getMockTripById } from '../../repositories/mockData/trips';
import { getMockGuideById } from '../../repositories/mockData/guides';
import { getMockTouristById } from '../../repositories/mockData/tourists';
import { adminRepository } from '../../db/repositories';
import { addMockAuditLog } from '../../repositories/mockData/auditLogs';
import { addMockNotification } from '../../repositories/mockData/stores';
import { NotificationType } from '../../types/enums';
import { generateId } from '../../utils/generators';

/**
 * Custom error class for review moderation errors
 */
export class ReviewModerationError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'ReviewModerationError';
  }
}

/**
 * Verify admin exists and is active
 */
async function verifyAdmin(adminId: string): Promise<void> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new ReviewModerationError('Admin not found', 'ADMIN_NOT_FOUND');
  }
  if (!admin.isActive) {
    throw new ReviewModerationError('Admin account is deactivated', 'ADMIN_INACTIVE');
  }
}

/**
 * Map review to list item format
 */
function mapReviewToListItem(review: Review): AdminReviewListItem {
  const tourist = getMockTouristById(review.touristId);
  const trip = review.tripId ? getMockTripById(review.tripId) : null;
  const guide = review.guideId ? getMockGuideById(review.guideId) : null;

  return {
    id: review.id,
    touristId: review.touristId,
    touristName: tourist ? `${tourist.firstName} ${tourist.lastName}` : 'Unknown',
    tripId: review.tripId,
    tripTitle: trip?.title,
    guideId: review.guideId,
    guideName: guide ? `${guide.firstName} ${guide.lastName}` : undefined,
    rating: review.rating,
    title: review.title,
    status: review.status || 'visible',
    isReported: review.isReported || false,
    createdAt: review.createdAt,
  };
}

/**
 * Map review to detailed format
 */
function mapReviewToDetails(review: Review): AdminReviewDetails {
  const base = mapReviewToListItem(review);

  return {
    ...base,
    comment: review.comment,
    images: review.images,
    guideResponse: review.guideResponse,
    report: review.report,
    hiddenAt: review.hiddenAt,
    hiddenBy: review.hiddenBy,
    hiddenReason: review.hiddenReason,
    deletedAt: review.deletedAt,
    deletedBy: review.deletedBy,
    deletionReason: review.deletionReason,
    updatedAt: review.updatedAt,
  };
}

/**
 * Get all reviews with optional filters
 * @param adminId - Admin ID performing the request
 * @param filters - Optional filters
 * @returns Paginated list of reviews
 */
export async function getAllReviews(
  adminId: string,
  filters?: ReviewModerationFilters
): Promise<PaginatedResult<AdminReviewListItem>> {
  await verifyAdmin(adminId);

  let reviews = getMockReviews();

  // Apply filters
  if (filters?.status) {
    reviews = reviews.filter((r) => (r.status || 'visible') === filters.status);
  }

  if (filters?.isReported !== undefined) {
    reviews = reviews.filter((r) => (r.isReported || false) === filters.isReported);
  }

  if (filters?.guideId) {
    reviews = reviews.filter((r) => r.guideId === filters.guideId);
  }

  if (filters?.touristId) {
    reviews = reviews.filter((r) => r.touristId === filters.touristId);
  }

  if (filters?.tripId) {
    reviews = reviews.filter((r) => r.tripId === filters.tripId);
  }

  if (filters?.minRating !== undefined) {
    reviews = reviews.filter((r) => r.rating >= filters.minRating!);
  }

  if (filters?.maxRating !== undefined) {
    reviews = reviews.filter((r) => r.rating <= filters.maxRating!);
  }

  if (filters?.fromDate) {
    reviews = reviews.filter((r) => r.createdAt >= filters.fromDate!);
  }

  if (filters?.toDate) {
    reviews = reviews.filter((r) => r.createdAt <= filters.toDate!);
  }

  if (filters?.search) {
    const search = filters.search.toLowerCase();
    reviews = reviews.filter(
      (r) =>
        r.title.toLowerCase().includes(search) ||
        r.comment.toLowerCase().includes(search)
    );
  }

  // Map to list items
  let items = reviews.map(mapReviewToListItem);

  // Sort
  const sortBy = filters?.sortBy || 'createdAt';
  const order = filters?.order || 'desc';

  items.sort((a, b) => {
    let comparison = 0;
    if (sortBy === 'createdAt') {
      comparison = a.createdAt.getTime() - b.createdAt.getTime();
    } else if (sortBy === 'rating') {
      comparison = a.rating - b.rating;
    }
    return order === 'asc' ? comparison : -comparison;
  });

  // Pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || 20;
  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paginatedItems = items.slice(start, start + limit);

  return {
    data: paginatedItems,
    total,
    page,
    limit,
    totalPages,
  };
}

/**
 * Get reported reviews
 * @param adminId - Admin ID performing the request
 * @returns Array of reported reviews
 */
export async function getReportedReviews(adminId: string): Promise<ReportedReview[]> {
  await verifyAdmin(adminId);

  const reviews = getMockReviews().filter(
    (r) => r.isReported && r.report && (r.status || 'visible') === 'visible'
  );

  return reviews.map((review) => ({
    ...mapReviewToListItem(review),
    report: review.report!,
  }));
}

/**
 * Get detailed review information
 * @param adminId - Admin ID performing the request
 * @param reviewId - Review ID to get details for
 * @returns Review details
 */
export async function getReviewDetails(
  adminId: string,
  reviewId: string
): Promise<AdminReviewDetails> {
  await verifyAdmin(adminId);

  const review = getMockReviewById(reviewId);
  if (!review) {
    throw new ReviewModerationError('Review not found', 'REVIEW_NOT_FOUND');
  }

  return mapReviewToDetails(review);
}

/**
 * Hide a review
 * @param adminId - Admin ID performing the action
 * @param reviewId - Review ID to hide
 * @param reason - Reason for hiding
 * @returns Updated review
 */
export async function hideReview(
  adminId: string,
  reviewId: string,
  reason: string
): Promise<Review> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!reason || reason.trim().length === 0) {
    throw new ReviewModerationError('Hide reason is required', 'REASON_REQUIRED');
  }

  const review = getMockReviewById(reviewId);
  if (!review) {
    throw new ReviewModerationError('Review not found', 'REVIEW_NOT_FOUND');
  }

  if (review.status === 'hidden') {
    throw new ReviewModerationError('Review is already hidden', 'ALREADY_HIDDEN');
  }

  if (review.status === 'deleted') {
    throw new ReviewModerationError('Cannot hide a deleted review', 'REVIEW_DELETED');
  }

  const now = new Date();
  const previousStatus = review.status || 'visible';

  const updatedReview = updateMockReview(reviewId, {
    status: 'hidden' as ReviewStatus,
    hiddenAt: now,
    hiddenBy: adminId,
    hiddenReason: reason,
  });

  if (!updatedReview) {
    throw new ReviewModerationError('Failed to update review', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'hide_review',
    targetType: 'review',
    targetId: reviewId,
    previousValue: { status: previousStatus },
    newValue: { status: 'hidden', hiddenReason: reason },
    reason,
  });

  // Send notification to tourist
  addMockNotification({
    id: generateId(),
    userId: review.touristId,
    type: NotificationType.REVIEW_HIDDEN,
    title: 'Review Hidden',
    message: `Your review has been hidden due to: ${reason}`,
    data: { reviewId, reason },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Review ${reviewId} hidden by admin ${adminId}`);

  return updatedReview;
}

/**
 * Unhide a review
 * @param adminId - Admin ID performing the action
 * @param reviewId - Review ID to unhide
 * @param notes - Optional notes
 * @returns Updated review
 */
export async function unhideReview(
  adminId: string,
  reviewId: string,
  notes?: string
): Promise<Review> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  const review = getMockReviewById(reviewId);
  if (!review) {
    throw new ReviewModerationError('Review not found', 'REVIEW_NOT_FOUND');
  }

  if (review.status !== 'hidden') {
    throw new ReviewModerationError('Review is not hidden', 'NOT_HIDDEN');
  }

  const now = new Date();

  const updatedReview = updateMockReview(reviewId, {
    status: 'visible' as ReviewStatus,
    hiddenAt: undefined,
    hiddenBy: undefined,
    hiddenReason: undefined,
  });

  if (!updatedReview) {
    throw new ReviewModerationError('Failed to update review', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'unhide_review',
    targetType: 'review',
    targetId: reviewId,
    previousValue: { status: 'hidden' },
    newValue: { status: 'visible' },
    reason: notes,
  });

  console.log(`[ADMIN] Review ${reviewId} unhidden by admin ${adminId}`);

  return updatedReview;
}

/**
 * Delete a review
 * @param adminId - Admin ID performing the action
 * @param reviewId - Review ID to delete
 * @param reason - Reason for deletion
 */
export async function deleteReview(
  adminId: string,
  reviewId: string,
  reason: string
): Promise<void> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!reason || reason.trim().length === 0) {
    throw new ReviewModerationError('Deletion reason is required', 'REASON_REQUIRED');
  }

  const review = getMockReviewById(reviewId);
  if (!review) {
    throw new ReviewModerationError('Review not found', 'REVIEW_NOT_FOUND');
  }

  if (review.status === 'deleted') {
    throw new ReviewModerationError('Review is already deleted', 'ALREADY_DELETED');
  }

  const now = new Date();
  const previousStatus = review.status || 'visible';

  // Soft delete - mark as deleted instead of removing
  const updatedReview = updateMockReview(reviewId, {
    status: 'deleted' as ReviewStatus,
    deletedAt: now,
    deletedBy: adminId,
    deletionReason: reason,
  });

  if (!updatedReview) {
    throw new ReviewModerationError('Failed to update review', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'delete_review',
    targetType: 'review',
    targetId: reviewId,
    previousValue: { status: previousStatus },
    newValue: { status: 'deleted', deletionReason: reason },
    reason,
  });

  // Send notification to tourist
  addMockNotification({
    id: generateId(),
    userId: review.touristId,
    type: NotificationType.REVIEW_DELETED,
    title: 'Review Deleted',
    message: `Your review has been removed due to: ${reason}`,
    data: { reviewId, reason },
    isRead: false,
    createdAt: now,
  });

  console.log(`[ADMIN] Review ${reviewId} deleted by admin ${adminId}`);
}

/**
 * Dismiss a review report
 * @param adminId - Admin ID performing the action
 * @param reviewId - Review ID to dismiss report for
 * @param notes - Optional notes
 * @returns Updated review
 */
export async function dismissReviewReport(
  adminId: string,
  reviewId: string,
  notes?: string
): Promise<Review> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  const review = getMockReviewById(reviewId);
  if (!review) {
    throw new ReviewModerationError('Review not found', 'REVIEW_NOT_FOUND');
  }

  if (!review.isReported) {
    throw new ReviewModerationError('Review is not reported', 'NOT_REPORTED');
  }

  const now = new Date();

  const updatedReview = updateMockReview(reviewId, {
    isReported: false,
    report: undefined,
  });

  if (!updatedReview) {
    throw new ReviewModerationError('Failed to update review', 'UPDATE_FAILED');
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'dismiss_review_report',
    targetType: 'review',
    targetId: reviewId,
    previousValue: { isReported: true, report: review.report },
    newValue: { isReported: false },
    reason: notes,
  });

  console.log(`[ADMIN] Report dismissed for review ${reviewId} by admin ${adminId}`);

  return updatedReview;
}

/**
 * Get review statistics
 * @param adminId - Admin ID performing the request
 * @returns Review statistics
 */
export async function getReviewStats(adminId: string): Promise<AdminReviewStats> {
  await verifyAdmin(adminId);

  const reviews = getMockReviews();
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const total = reviews.length;
  const visible = reviews.filter((r) => (r.status || 'visible') === 'visible').length;
  const hidden = reviews.filter((r) => r.status === 'hidden').length;
  const deleted = reviews.filter((r) => r.status === 'deleted').length;
  const reported = reviews.filter(
    (r) => r.isReported && (r.status || 'visible') === 'visible'
  ).length;

  const today = reviews.filter((r) => r.createdAt >= todayStart).length;
  const thisWeek = reviews.filter((r) => r.createdAt >= weekAgo).length;
  const thisMonth = reviews.filter((r) => r.createdAt >= monthAgo).length;

  // Calculate average rating
  const visibleReviews = reviews.filter((r) => (r.status || 'visible') === 'visible');
  const averageRating = visibleReviews.length > 0
    ? visibleReviews.reduce((sum, r) => sum + r.rating, 0) / visibleReviews.length
    : 0;

  return {
    total,
    visible,
    hidden,
    deleted,
    reported,
    today,
    thisWeek,
    thisMonth,
    averageRating,
  };
}
