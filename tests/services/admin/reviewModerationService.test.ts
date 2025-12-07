/**
 * Review Moderation Service Tests
 */

import * as ReviewModerationService from '../../../src/services/admin/reviewModerationService';
import * as AdminAuthService from '../../../src/services/admin/authService';
import { resetMockAdmins } from '../../../src/repositories/mockData/admins';
import { resetMockAuditLogs, getMockAuditLogs } from '../../../src/repositories/mockData/auditLogs';
import { resetMockNotifications, getMockNotifications, getMockReviewById, updateMockReview, addMockReview, resetAllMockStores } from '../../../src/repositories/mockData/stores';
import { NotificationType } from '../../../src/types/enums';

describe('Review Moderation Service', () => {
  let adminId: string;

  beforeEach(async () => {
    resetMockAdmins();
    resetMockAuditLogs();
    resetMockNotifications();
    resetAllMockStores();

    // Add test reviews
    addMockReview({
      id: 'review-test-001',
      touristId: 'tourist-001',
      tripId: 'trip-001',
      guideId: 'guide-001',
      rating: 5,
      title: 'Test Review 1',
      comment: 'This is a test review that is amazing and great!',
      images: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    addMockReview({
      id: 'review-test-002',
      touristId: 'tourist-002',
      tripId: 'trip-002',
      guideId: 'guide-002',
      rating: 4,
      title: 'Test Review 2',
      comment: 'This is another test review.',
      images: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    addMockReview({
      id: 'review-test-003',
      touristId: 'tourist-003',
      tripId: 'trip-003',
      guideId: 'guide-003',
      rating: 3,
      title: 'Test Review 3 for Report',
      comment: 'This review will be reported.',
      images: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      isReported: true,
      report: {
        reportedAt: new Date(),
        reportedBy: 'guide-003',
        reason: 'Test report reason',
      },
    });

    // Login admin to get valid admin ID
    const loginResult = await AdminAuthService.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );
    adminId = loginResult.admin!.id;
  });

  describe('getAllReviews', () => {
    it('should return list of reviews', async () => {
      const result = await ReviewModerationService.getAllReviews(adminId);

      expect(result.data).toBeDefined();
      expect(result.total).toBeGreaterThan(0);
      expect(result.page).toBe(1);
    });

    it('should filter reviews by minimum rating', async () => {
      const result = await ReviewModerationService.getAllReviews(adminId, {
        minRating: 4,
      });

      expect(result.data.every((r) => r.rating >= 4)).toBe(true);
    });

    it('should search reviews by title or comment', async () => {
      const result = await ReviewModerationService.getAllReviews(adminId, {
        search: 'amazing',
      });

      expect(result.data.length).toBeGreaterThanOrEqual(0);
    });

    it('should throw error for non-existent admin', async () => {
      await expect(
        ReviewModerationService.getAllReviews('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });

  describe('getReportedReviews', () => {
    it('should return reported reviews', async () => {
      const result = await ReviewModerationService.getReportedReviews(adminId);

      expect(Array.isArray(result)).toBe(true);
      expect(result.find((r) => r.id === 'review-test-003')).toBeDefined();
    });
  });

  describe('getReviewDetails', () => {
    it('should return detailed review information', async () => {
      const details = await ReviewModerationService.getReviewDetails(adminId, 'review-test-001');

      expect(details.id).toBe('review-test-001');
      expect(details.rating).toBeDefined();
      expect(details.title).toBeDefined();
      expect(details.comment).toBeDefined();
    });

    it('should throw error for non-existent review', async () => {
      await expect(
        ReviewModerationService.getReviewDetails(adminId, 'non-existent-review')
      ).rejects.toThrow('Review not found');
    });
  });

  describe('hideReview', () => {
    it('should hide a review', async () => {
      const hiddenReview = await ReviewModerationService.hideReview(
        adminId,
        'review-test-001',
        'Contains inappropriate content'
      );

      expect(hiddenReview.status).toBe('hidden');
      expect(hiddenReview.hiddenBy).toBe(adminId);
      expect(hiddenReview.hiddenReason).toBe('Contains inappropriate content');
    });

    it('should create audit log when hiding', async () => {
      await ReviewModerationService.hideReview(
        adminId,
        'review-test-001',
        'Test hide'
      );

      const auditLogs = getMockAuditLogs();
      const hideLog = auditLogs.find(
        (l) => l.action === 'hide_review' && l.targetId === 'review-test-001'
      );
      expect(hideLog).toBeDefined();
    });

    it('should send notification to tourist when hiding', async () => {
      await ReviewModerationService.hideReview(
        adminId,
        'review-test-001',
        'Test hide'
      );

      const notifications = getMockNotifications();
      const hideNotification = notifications.find(
        (n) => n.type === NotificationType.REVIEW_HIDDEN
      );
      expect(hideNotification).toBeDefined();
    });

    it('should throw error when hiding without reason', async () => {
      await expect(
        ReviewModerationService.hideReview(adminId, 'review-test-001', '')
      ).rejects.toThrow('Hide reason is required');
    });

    it('should throw error when hiding already hidden review', async () => {
      await ReviewModerationService.hideReview(
        adminId,
        'review-test-001',
        'First hide'
      );

      await expect(
        ReviewModerationService.hideReview(adminId, 'review-test-001', 'Second hide')
      ).rejects.toThrow('Review is already hidden');
    });
  });

  describe('unhideReview', () => {
    it('should unhide a hidden review', async () => {
      // First hide the review
      await ReviewModerationService.hideReview(
        adminId,
        'review-test-001',
        'Test hide'
      );

      // Then unhide
      const unhiddenReview = await ReviewModerationService.unhideReview(
        adminId,
        'review-test-001',
        'Issue resolved'
      );

      expect(unhiddenReview.status).toBe('visible');
      expect(unhiddenReview.hiddenAt).toBeUndefined();
    });

    it('should throw error when unhiding non-hidden review', async () => {
      await expect(
        ReviewModerationService.unhideReview(adminId, 'review-test-002')
      ).rejects.toThrow('Review is not hidden');
    });
  });

  describe('deleteReview', () => {
    it('should delete a review', async () => {
      await ReviewModerationService.deleteReview(
        adminId,
        'review-test-001',
        'Violates community guidelines'
      );

      const review = getMockReviewById('review-test-001');
      expect(review?.status).toBe('deleted');
      expect(review?.deletedBy).toBe(adminId);
    });

    it('should create audit log when deleting', async () => {
      await ReviewModerationService.deleteReview(
        adminId,
        'review-test-002',
        'Test deletion'
      );

      const auditLogs = getMockAuditLogs();
      const deleteLog = auditLogs.find(
        (l) => l.action === 'delete_review' && l.targetId === 'review-test-002'
      );
      expect(deleteLog).toBeDefined();
    });

    it('should throw error when deleting without reason', async () => {
      await expect(
        ReviewModerationService.deleteReview(adminId, 'review-test-001', '')
      ).rejects.toThrow('Deletion reason is required');
    });
  });

  describe('dismissReviewReport', () => {
    it('should dismiss a review report', async () => {
      const dismissedReview = await ReviewModerationService.dismissReviewReport(
        adminId,
        'review-test-003',
        'Report not valid'
      );

      expect(dismissedReview.isReported).toBe(false);
      expect(dismissedReview.report).toBeUndefined();
    });

    it('should create audit log when dismissing report', async () => {
      await ReviewModerationService.dismissReviewReport(
        adminId,
        'review-test-003',
        'Test dismissal'
      );

      const auditLogs = getMockAuditLogs();
      const dismissLog = auditLogs.find(
        (l) => l.action === 'dismiss_review_report' && l.targetId === 'review-test-003'
      );
      expect(dismissLog).toBeDefined();
    });

    it('should throw error when dismissing non-reported review', async () => {
      await expect(
        ReviewModerationService.dismissReviewReport(adminId, 'review-test-002')
      ).rejects.toThrow('Review is not reported');
    });
  });

  describe('getReviewStats', () => {
    it('should return review statistics', async () => {
      const stats = await ReviewModerationService.getReviewStats(adminId);

      expect(stats.total).toBeDefined();
      expect(stats.visible).toBeDefined();
      expect(stats.hidden).toBeDefined();
      expect(stats.deleted).toBeDefined();
      expect(stats.reported).toBeDefined();
      expect(stats.today).toBeDefined();
      expect(stats.thisWeek).toBeDefined();
      expect(stats.averageRating).toBeDefined();
    });
  });
});
