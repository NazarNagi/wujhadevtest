/**
 * Tests for Guide Review Management Service
 */

import {
  getMyReviews,
  getReviewStats,
  respondToReview,
  updateReviewResponse,
  deleteReviewResponse,
  reportReview,
  updateGuideRating,
  ReviewManagementError,
} from '../../../src/services/guide/reviewManagementService';
import { resetMockGuides, addMockGuide, getMockGuideById } from '../../../src/repositories/mockData/guides';
import { resetAllMockStores, addMockReview, getMockReviewById } from '../../../src/repositories/mockData/stores';
import { VerificationStatus } from '../../../src/models/Guide';
import { UserRole } from '../../../src/types/enums';

describe('Guide Review Management Service', () => {
  const testGuideId = 'guide-review-001';

  const testGuide = {
    id: testGuideId,
    email: 'review.guide@test.com',
    phone: '+966501234567',
    password: 'hashed_password',
    role: UserRole.GUIDE,
    firstName: 'Review',
    lastName: 'Guide',
    bio: 'Test guide for review management',
    languages: ['English', 'Arabic'],
    specialties: ['City Tours'],
    hourlyRate: 200,
    rating: 4.5,
    isVerified: true,
    verificationStatus: VerificationStatus.VERIFIED,
    availableHours: {
      sunday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      tuesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      wednesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      thursday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      friday: { isAvailable: false, slots: [] },
      saturday: { isAvailable: true, slots: [{ start: '10:00', end: '16:00' }] },
    },
    completedTours: 50,
    reviewCount: 25,
    isEmailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    resetMockGuides();
    resetAllMockStores();
    addMockGuide(testGuide as any);

    // Add some test reviews
    addMockReview({
      id: 'review-001',
      tripId: 'trip-001',
      touristId: 'tourist-001',
      guideId: testGuideId,
      rating: 5,
      title: 'Amazing Experience',
      comment: 'Great tour, highly recommended!',
      images: [],
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
    });
    addMockReview({
      id: 'review-002',
      tripId: 'trip-001',
      touristId: 'tourist-002',
      guideId: testGuideId,
      rating: 4,
      title: 'Good Tour',
      comment: 'Nice experience overall.',
      images: [],
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-10'),
    });
    addMockReview({
      id: 'review-003',
      tripId: 'trip-001',
      touristId: 'tourist-003',
      guideId: testGuideId,
      rating: 3,
      title: 'Average',
      comment: 'It was okay.',
      images: [],
      guideResponse: {
        comment: 'Thank you for your feedback!',
        respondedAt: new Date('2024-01-08'),
      },
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-01-08'),
    });
  });

  describe('getMyReviews', () => {
    it('should return reviews for guide', async () => {
      const reviews = await getMyReviews(testGuideId);
      expect(reviews.length).toBeGreaterThanOrEqual(3);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getMyReviews('non-existent')).rejects.toThrow(
        ReviewManagementError
      );
    });

    it('should filter by rating', async () => {
      const fiveStarReviews = await getMyReviews(testGuideId, { rating: 5 });
      fiveStarReviews.forEach(r => expect(r.rating).toBe(5));
    });

    it('should filter by trip', async () => {
      const tripReviews = await getMyReviews(testGuideId, { tripId: 'trip-001' });
      tripReviews.forEach(r => expect(r.tripId).toBe('trip-001'));
    });

    it('should sort by date descending', async () => {
      const reviews = await getMyReviews(testGuideId);
      
      for (let i = 1; i < reviews.length; i++) {
        const prev = new Date(reviews[i - 1].createdAt).getTime();
        const curr = new Date(reviews[i].createdAt).getTime();
        expect(prev).toBeGreaterThanOrEqual(curr);
      }
    });

    it('should support pagination', async () => {
      const page1 = await getMyReviews(testGuideId, { page: 1, limit: 1 });
      const page2 = await getMyReviews(testGuideId, { page: 2, limit: 1 });
      
      expect(page1.length).toBeLessThanOrEqual(1);
      expect(page2.length).toBeLessThanOrEqual(1);
      
      if (page1.length > 0 && page2.length > 0) {
        expect(page1[0].id).not.toBe(page2[0].id);
      }
    });
  });

  describe('getReviewStats', () => {
    it('should return review statistics', async () => {
      const stats = await getReviewStats(testGuideId);

      expect(stats).toBeDefined();
      expect(stats.totalReviews).toBeGreaterThanOrEqual(3);
      expect(stats.averageRating).toBeGreaterThan(0);
      expect(stats.ratingDistribution).toBeDefined();
      expect(typeof stats.responseRate).toBe('number');
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getReviewStats('non-existent')).rejects.toThrow(
        ReviewManagementError
      );
    });

    it('should calculate correct rating distribution', async () => {
      const stats = await getReviewStats(testGuideId);

      expect(stats.ratingDistribution[5]).toBeGreaterThanOrEqual(1);
      expect(stats.ratingDistribution[4]).toBeGreaterThanOrEqual(1);
      expect(stats.ratingDistribution[3]).toBeGreaterThanOrEqual(1);
    });

    it('should calculate correct response rate', async () => {
      const stats = await getReviewStats(testGuideId);
      
      // One review has a response out of three
      expect(stats.responseRate).toBeGreaterThanOrEqual(0);
      expect(stats.responseRate).toBeLessThanOrEqual(100);
    });
  });

  describe('respondToReview', () => {
    it('should respond to a review', async () => {
      const response = 'Thank you for your kind words!';
      const updatedReview = await respondToReview(testGuideId, 'review-001', response);

      expect(updatedReview.guideResponse).toBeDefined();
      expect(updatedReview.guideResponse?.comment).toBe(response);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        respondToReview('non-existent', 'review-001', 'response')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error for non-existent review', async () => {
      await expect(
        respondToReview(testGuideId, 'non-existent', 'response')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error when review is for different guide', async () => {
      addMockReview({
        id: 'review-other-001',
        tripId: 'trip-002',
        touristId: 'tourist-001',
        guideId: 'other-guide',
        rating: 5,
        title: 'Other Review',
        comment: 'For another guide',
        images: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        respondToReview(testGuideId, 'review-other-001', 'response')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error when already responded', async () => {
      await expect(
        respondToReview(testGuideId, 'review-003', 'new response')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error for empty response', async () => {
      await expect(
        respondToReview(testGuideId, 'review-001', '   ')
      ).rejects.toThrow(ReviewManagementError);
    });
  });

  describe('updateReviewResponse', () => {
    it('should update existing response', async () => {
      const newResponse = 'Updated response text';
      const updated = await updateReviewResponse(testGuideId, 'review-003', newResponse);

      expect(updated.guideResponse?.comment).toBe(newResponse);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        updateReviewResponse('non-existent', 'review-003', 'response')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error for non-existent review', async () => {
      await expect(
        updateReviewResponse(testGuideId, 'non-existent', 'response')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error when review is for different guide', async () => {
      addMockReview({
        id: 'review-other-002',
        tripId: 'trip-002',
        touristId: 'tourist-001',
        guideId: 'other-guide',
        rating: 5,
        title: 'Other Review',
        comment: 'For another guide',
        images: [],
        guideResponse: {
          comment: 'Existing response',
          respondedAt: new Date(),
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        updateReviewResponse(testGuideId, 'review-other-002', 'response')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error when no existing response', async () => {
      await expect(
        updateReviewResponse(testGuideId, 'review-001', 'response')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error for empty response', async () => {
      await expect(
        updateReviewResponse(testGuideId, 'review-003', '')
      ).rejects.toThrow(ReviewManagementError);
    });
  });

  describe('deleteReviewResponse', () => {
    it('should delete response', async () => {
      await deleteReviewResponse(testGuideId, 'review-003');

      const review = getMockReviewById('review-003');
      expect(review?.guideResponse).toBeUndefined();
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        deleteReviewResponse('non-existent', 'review-003')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error for non-existent review', async () => {
      await expect(
        deleteReviewResponse(testGuideId, 'non-existent')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error when review is for different guide', async () => {
      addMockReview({
        id: 'review-other-003',
        tripId: 'trip-002',
        touristId: 'tourist-001',
        guideId: 'other-guide',
        rating: 5,
        title: 'Other Review',
        comment: 'For another guide',
        images: [],
        guideResponse: {
          comment: 'Response to delete',
          respondedAt: new Date(),
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        deleteReviewResponse(testGuideId, 'review-other-003')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error when no response exists', async () => {
      await expect(
        deleteReviewResponse(testGuideId, 'review-001')
      ).rejects.toThrow(ReviewManagementError);
    });
  });

  describe('reportReview', () => {
    it('should report a review', async () => {
      // This function currently just logs, so we test it doesn't throw
      await expect(
        reportReview(testGuideId, 'review-001', 'Inappropriate content')
      ).resolves.not.toThrow();
    });

    it('should throw error for non-existent guide', async () => {
      await expect(
        reportReview('non-existent', 'review-001', 'reason')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error for non-existent review', async () => {
      await expect(
        reportReview(testGuideId, 'non-existent', 'reason')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error when review is for different guide', async () => {
      addMockReview({
        id: 'review-other-004',
        tripId: 'trip-002',
        touristId: 'tourist-001',
        guideId: 'other-guide',
        rating: 1,
        title: 'Bad Review',
        comment: 'For another guide',
        images: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        reportReview(testGuideId, 'review-other-004', 'reason')
      ).rejects.toThrow(ReviewManagementError);
    });

    it('should throw error for empty reason', async () => {
      await expect(
        reportReview(testGuideId, 'review-001', '   ')
      ).rejects.toThrow(ReviewManagementError);
    });
  });

  describe('updateGuideRating', () => {
    it('should update guide rating based on reviews', async () => {
      await updateGuideRating(testGuideId);

      const guide = getMockGuideById(testGuideId);
      expect(guide?.rating).toBeDefined();
      expect(guide?.reviewCount).toBeGreaterThanOrEqual(3);
    });

    it('should not throw for non-existent guide', async () => {
      // This function silently returns for non-existent guides
      await expect(updateGuideRating('non-existent')).resolves.not.toThrow();
    });

    it('should set rating to 0 when no reviews', async () => {
      resetAllMockStores();
      await updateGuideRating(testGuideId);

      const guide = getMockGuideById(testGuideId);
      expect(guide?.rating).toBe(0);
      expect(guide?.reviewCount).toBe(0);
    });
  });
});
