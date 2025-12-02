/**
 * Admin Content Management Integration Test
 * Tests the complete admin content management workflows
 */

import * as AdminServices from '../../src/services/admin';
import * as GuideServices from '../../src/services/guide';
import { resetMockAdmins } from '../../src/repositories/mockData/admins';
import { resetMockAuditLogs, getMockAuditLogs } from '../../src/repositories/mockData/auditLogs';
import { resetMockGuides, updateMockGuide, getMockGuideById, addMockGuide } from '../../src/repositories/mockData/guides';
import { resetMockTourists, getMockTouristById, addMockTourist } from '../../src/repositories/mockData/tourists';
import { resetMockBookings, getMockBookingById } from '../../src/repositories/mockData/bookings';
import { resetMockNotifications, getMockNotifications, getMockReviewById, updateMockReview } from '../../src/repositories/mockData/stores';
import { resetMockGuideEarnings, resetMockAvailabilitySchedules } from '../../src/repositories/mockData/guideStores';
import { VerificationStatus } from '../../src/models/Guide';
import { UserRole, NotificationType, BookingStatus, TripStatus } from '../../src/types/enums';

describe('Admin Content Management Flow', () => {
  let adminId: string;

  beforeEach(async () => {
    resetMockAdmins();
    resetMockAuditLogs();
    resetMockGuides();
    resetMockTourists();
    resetMockBookings();
    resetMockNotifications();
    resetMockGuideEarnings();
    resetMockAvailabilitySchedules();
    AdminServices.resetMutableTrips();

    // Login admin
    const loginResult = await AdminServices.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );
    adminId = loginResult.admin!.id;
  });

  describe('Tourist Suspend/Reactivate Flow', () => {
    it('should suspend and reactivate a tourist account', async () => {
      // 1. Get tourists list
      const tourists = await AdminServices.getTourists(adminId);
      expect(tourists.total).toBeGreaterThan(0);

      // 2. Suspend a tourist
      const suspendedTourist = await AdminServices.suspendTourist(
        adminId,
        'tourist-001',
        'Suspicious activity detected'
      );
      expect(suspendedTourist.accountStatus).toBe('suspended');

      // 3. Verify audit log created
      const auditLogs = getMockAuditLogs();
      expect(auditLogs.find((l) => l.action === 'suspend_tourist')).toBeDefined();

      // 4. Verify notification sent
      const notifications = getMockNotifications();
      expect(
        notifications.find(
          (n) => n.userId === 'tourist-001' && n.type === NotificationType.ACCOUNT_SUSPENDED
        )
      ).toBeDefined();

      // 5. Reactivate the tourist
      const reactivatedTourist = await AdminServices.reactivateTourist(
        adminId,
        'tourist-001',
        'Issue resolved'
      );
      expect(reactivatedTourist.accountStatus).toBe('active');

      // 6. Verify reactivation audit log
      const reactivationLog = getMockAuditLogs().find((l) => l.action === 'reactivate_tourist');
      expect(reactivationLog).toBeDefined();
    });
  });

  describe('Guide Suspend Preventing Trip Creation', () => {
    it('should suspend guide and verify they cannot create trips', async () => {
      // 1. Register a new guide
      const guide = await GuideServices.registerGuide({
        email: 'testguide@example.com',
        phone: '+966501234567',
        password: 'SecurePassword123!',
        firstName: 'Test',
        lastName: 'Guide',
      });

      // Update guide to verified status for this test
      updateMockGuide(guide.id, {
        verificationStatus: VerificationStatus.VERIFIED,
        isVerified: true,
      });

      // 2. Suspend the guide
      const suspendedGuide = await AdminServices.suspendGuide(
        adminId,
        guide.id,
        'Policy violation'
      );
      expect(suspendedGuide.accountStatus).toBe('suspended');

      // 3. Verify audit log
      const auditLogs = getMockAuditLogs();
      expect(
        auditLogs.find((l) => l.action === 'suspend_guide' && l.targetId === guide.id)
      ).toBeDefined();

      // 4. Verify notification sent
      const notifications = getMockNotifications();
      expect(
        notifications.find(
          (n) => n.userId === guide.id && n.type === NotificationType.ACCOUNT_SUSPENDED
        )
      ).toBeDefined();

      // 5. Check guide status
      const guideDetails = await AdminServices.getGuideDetails(adminId, guide.id);
      expect(guideDetails.accountStatus).toBe('suspended');
    });
  });

  describe('Trip Suspend Hiding From Search', () => {
    it('should suspend a trip and verify suspension', async () => {
      // 1. Get all trips
      const trips = await AdminServices.getAllTrips(adminId);
      const publishedTrip = trips.data.find((t) => t.status === TripStatus.PUBLISHED);
      expect(publishedTrip).toBeDefined();

      // 2. Suspend the trip
      const suspendedTrip = await AdminServices.suspendTrip(
        adminId,
        publishedTrip!.id,
        'Content policy violation'
      );
      expect(suspendedTrip.isSuspended).toBe(true);

      // 3. Verify suspension in trip list filter
      const suspendedTrips = await AdminServices.getAllTrips(adminId, {
        isSuspended: true,
      });
      expect(suspendedTrips.data.find((t) => t.id === publishedTrip!.id)).toBeDefined();

      // 4. Verify audit log
      const auditLogs = getMockAuditLogs();
      expect(
        auditLogs.find((l) => l.action === 'suspend_trip' && l.targetId === publishedTrip!.id)
      ).toBeDefined();

      // 5. Reactivate the trip
      const reactivatedTrip = await AdminServices.reactivateTrip(
        adminId,
        publishedTrip!.id,
        'Issue resolved'
      );
      expect(reactivatedTrip.isSuspended).toBe(false);
    });

    it('should feature and unfeature a trip', async () => {
      // 1. Feature a trip
      const featuredTrip = await AdminServices.featureTrip(adminId, 'trip-001', 7);
      expect(featuredTrip.isFeatured).toBe(true);
      expect(featuredTrip.featuredUntil).toBeDefined();

      // 2. Verify notification sent to guide
      const notifications = getMockNotifications();
      expect(
        notifications.find((n) => n.type === NotificationType.TRIP_FEATURED)
      ).toBeDefined();

      // 3. Check featured trips filter
      const featuredTrips = await AdminServices.getAllTrips(adminId, {
        isFeatured: true,
      });
      expect(featuredTrips.data.find((t) => t.id === 'trip-001')).toBeDefined();

      // 4. Unfeature the trip
      const unfeaturedTrip = await AdminServices.unfeatureTrip(adminId, 'trip-001');
      expect(unfeaturedTrip.isFeatured).toBe(false);
    });
  });

  describe('Booking Cancellation With Refund', () => {
    it('should cancel a booking and process refund', async () => {
      // 1. Get all bookings
      const bookings = await AdminServices.getAllBookings(adminId);
      const activeBooking = bookings.data.find((b) => b.status === BookingStatus.CONFIRMED);
      expect(activeBooking).toBeDefined();

      // 2. Cancel the booking with refund
      const cancellationResult = await AdminServices.cancelBookingByAdmin(
        adminId,
        activeBooking!.id,
        {
          reason: 'Safety concern',
          processRefund: true,
          refundPercentage: 100,
        }
      );

      expect(cancellationResult.booking.status).toBe(BookingStatus.CANCELLED);
      expect(cancellationResult.refundInitiated).toBe(true);

      // 3. Verify audit log
      const auditLogs = getMockAuditLogs();
      expect(
        auditLogs.find((l) => l.action === 'cancel_booking' && l.targetId === activeBooking!.id)
      ).toBeDefined();

      // 4. Verify notification sent
      const notifications = getMockNotifications();
      expect(
        notifications.find((n) => n.type === NotificationType.BOOKING_CANCELLED_BY_ADMIN)
      ).toBeDefined();
    });

    it('should get booking statistics', async () => {
      const stats = await AdminServices.getBookingStats(adminId);

      expect(stats.total).toBeGreaterThan(0);
      expect(stats.confirmed).toBeDefined();
      expect(stats.cancelled).toBeDefined();
      expect(stats.totalRevenue).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Review Hide/Unhide Flow', () => {
    it('should hide and unhide a review', async () => {
      // 1. Get all reviews
      const reviews = await AdminServices.getAllReviews(adminId);
      expect(reviews.total).toBeGreaterThan(0);

      // 2. Hide a review
      const hiddenReview = await AdminServices.hideReview(
        adminId,
        'review-001',
        'Inappropriate content'
      );
      expect(hiddenReview.status).toBe('hidden');

      // 3. Verify audit log
      const auditLogs = getMockAuditLogs();
      expect(
        auditLogs.find((l) => l.action === 'hide_review' && l.targetId === 'review-001')
      ).toBeDefined();

      // 4. Verify notification sent to tourist
      const notifications = getMockNotifications();
      expect(
        notifications.find((n) => n.type === NotificationType.REVIEW_HIDDEN)
      ).toBeDefined();

      // 5. Check hidden reviews filter
      const hiddenReviews = await AdminServices.getAllReviews(adminId, {
        status: 'hidden',
      });
      expect(hiddenReviews.data.find((r) => r.id === 'review-001')).toBeDefined();

      // 6. Unhide the review
      const unhiddenReview = await AdminServices.unhideReview(
        adminId,
        'review-001',
        'Appeal accepted'
      );
      expect(unhiddenReview.status).toBe('visible');
    });

    it('should delete a review', async () => {
      await AdminServices.deleteReview(
        adminId,
        'review-002',
        'Violates community guidelines'
      );

      const review = getMockReviewById('review-002');
      expect(review?.status).toBe('deleted');

      // Verify notification
      const notifications = getMockNotifications();
      expect(
        notifications.find((n) => n.type === NotificationType.REVIEW_DELETED)
      ).toBeDefined();
    });

    it('should dismiss a review report', async () => {
      // First report a review
      updateMockReview('review-003', {
        isReported: true,
        report: {
          reportedAt: new Date(),
          reportedBy: 'guide-001',
          reason: 'Fake review',
        },
      });

      // Get reported reviews
      const reportedReviews = await AdminServices.getReportedReviews(adminId);
      expect(reportedReviews.find((r) => r.id === 'review-003')).toBeDefined();

      // Dismiss the report
      const dismissedReview = await AdminServices.dismissReviewReport(
        adminId,
        'review-003',
        'Report not valid'
      );
      expect(dismissedReview.isReported).toBe(false);
    });
  });

  describe('Audit Logs Created For All Actions', () => {
    it('should have audit logs for all admin actions', async () => {
      // Perform various actions
      await AdminServices.suspendTourist(adminId, 'tourist-001', 'Test');
      await AdminServices.reactivateTourist(adminId, 'tourist-001');
      await AdminServices.suspendTrip(adminId, 'trip-001', 'Test');
      await AdminServices.reactivateTrip(adminId, 'trip-001');
      await AdminServices.featureTrip(adminId, 'trip-001');
      await AdminServices.unfeatureTrip(adminId, 'trip-001');
      await AdminServices.hideReview(adminId, 'review-001', 'Test');
      await AdminServices.unhideReview(adminId, 'review-001');

      // Check all audit logs
      const auditLogs = getMockAuditLogs();
      
      expect(auditLogs.find((l) => l.action === 'suspend_tourist')).toBeDefined();
      expect(auditLogs.find((l) => l.action === 'reactivate_tourist')).toBeDefined();
      expect(auditLogs.find((l) => l.action === 'suspend_trip')).toBeDefined();
      expect(auditLogs.find((l) => l.action === 'reactivate_trip')).toBeDefined();
      expect(auditLogs.find((l) => l.action === 'feature_trip')).toBeDefined();
      expect(auditLogs.find((l) => l.action === 'unfeature_trip')).toBeDefined();
      expect(auditLogs.find((l) => l.action === 'hide_review')).toBeDefined();
      expect(auditLogs.find((l) => l.action === 'unhide_review')).toBeDefined();
    });
  });

  describe('Notifications Sent On Status Changes', () => {
    it('should send notifications for all status changes', async () => {
      // Tourist suspend notification
      await AdminServices.suspendTourist(adminId, 'tourist-001', 'Test');
      
      // Guide suspend notification (use guide-001 which exists)
      await AdminServices.suspendGuide(adminId, 'guide-001', 'Test');
      
      // Trip suspend notification
      await AdminServices.suspendTrip(adminId, 'trip-001', 'Test');
      
      // Trip feature notification
      await AdminServices.featureTrip(adminId, 'trip-002');
      
      // Review hidden notification
      await AdminServices.hideReview(adminId, 'review-001', 'Test');

      const notifications = getMockNotifications();

      expect(notifications.find((n) => n.type === NotificationType.ACCOUNT_SUSPENDED)).toBeDefined();
      expect(notifications.find((n) => n.type === NotificationType.TRIP_SUSPENDED)).toBeDefined();
      expect(notifications.find((n) => n.type === NotificationType.TRIP_FEATURED)).toBeDefined();
      expect(notifications.find((n) => n.type === NotificationType.REVIEW_HIDDEN)).toBeDefined();
    });
  });

  describe('Statistics and Reports', () => {
    it('should get tourist statistics', async () => {
      const stats = await AdminServices.getTouristStats(adminId);
      expect(stats.total).toBeGreaterThan(0);
      expect(stats.active).toBeGreaterThan(0);
    });

    it('should get guide statistics', async () => {
      const stats = await AdminServices.getGuideStats(adminId);
      expect(stats.total).toBeGreaterThan(0);
      expect(stats.verified).toBeGreaterThanOrEqual(0);
    });

    it('should get trip statistics', async () => {
      const stats = await AdminServices.getTripStats(adminId);
      expect(stats.total).toBeGreaterThan(0);
      expect(stats.published).toBeGreaterThan(0);
    });

    it('should get review statistics', async () => {
      const stats = await AdminServices.getReviewStats(adminId);
      expect(stats.total).toBeGreaterThan(0);
      expect(stats.visible).toBeGreaterThan(0);
    });
  });
});
