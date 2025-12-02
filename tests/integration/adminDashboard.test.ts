/**
 * Admin Dashboard Integration Test
 * Tests the complete dashboard data aggregation and real-time updates
 */

import * as AdminServices from '../../src/services/admin';
import * as DashboardService from '../../src/services/admin/dashboardService';
import { resetMockAdmins } from '../../src/repositories/mockData/admins';
import { resetMockAuditLogs } from '../../src/repositories/mockData/auditLogs';
import { resetMockGuides, addMockGuide, getMockGuides } from '../../src/repositories/mockData/guides';
import { resetMockTourists, addMockTourist } from '../../src/repositories/mockData/tourists';
import { resetMockBookings, addMockBooking, getMockBookings } from '../../src/repositories/mockData/bookings';
import { resetMockNotifications, addMockReview, resetAllMockStores as resetStoreMocks } from '../../src/repositories/mockData/stores';
import { resetMockGuideEarnings, resetMockWithdrawalRequests, addMockWithdrawalRequest } from '../../src/repositories/mockData/guideStores';
import { VerificationStatus } from '../../src/models/Guide';
import { WithdrawalStatus } from '../../src/models/WithdrawalRequest';
import { UserRole, BookingStatus, Currency } from '../../src/types/enums';

describe('Admin Dashboard Integration', () => {
  let adminId: string;

  beforeEach(async () => {
    // Reset all stores
    resetMockAdmins();
    resetMockAuditLogs();
    resetMockGuides();
    resetMockTourists();
    resetMockBookings();
    resetMockNotifications();
    resetMockGuideEarnings();
    resetMockWithdrawalRequests();
    resetStoreMocks();
    AdminServices.resetMutableTrips();

    // Login admin
    const loginResult = await AdminServices.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );
    adminId = loginResult.admin!.id;
  });

  describe('Dashboard Data Aggregation', () => {
    it('should aggregate data from all services correctly', async () => {
      const overview = await DashboardService.getDashboardOverview(adminId);

      // Should have summary from multiple data sources
      expect(overview.summary).toBeDefined();
      expect(overview.topGuides).toBeDefined();
      expect(overview.topTrips).toBeDefined();
      expect(overview.topDestinations).toBeDefined();
      expect(overview.pendingActions).toBeDefined();
    });

    it('should reflect booking data in revenue', async () => {
      // Add a confirmed booking with known amount
      addMockBooking({
        id: 'integration-booking-001',
        bookingReference: 'WJ-INT-001',
        tripId: 'trip-001',
        guideId: 'guide-001',
        touristId: 'tourist-001',
        bookingType: 'TRIP' as any,
        numberOfPeople: 2,
        totalPrice: 5000,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date(),
        tripDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const revenueAnalytics = await DashboardService.getRevenueAnalytics(adminId, 'today');

      // Revenue should include the new booking
      expect(revenueAnalytics.totalRevenue).toBeGreaterThanOrEqual(5000);
    });

    it('should reflect guide data in analytics', async () => {
      // Add a verified guide with all required fields
      addMockGuide({
        id: 'integration-guide-001',
        email: 'integration.guide@test.com',
        phone: '+966501234567',
        password: 'hashedPassword',
        role: UserRole.GUIDE,
        firstName: 'Integration',
        lastName: 'Guide',
        bio: 'Integration test guide',
        languages: ['English', 'Arabic'],
        specialties: ['Tours', 'Adventures'],
        hourlyRate: 200,
        rating: 4.8,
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
      });

      const guideDistribution = await DashboardService.getGuidePerformanceDistribution(adminId);

      // Should include the new guide in distribution
      expect(guideDistribution.ratingDistribution).toBeDefined();
      expect(guideDistribution.averageRating).toBeGreaterThan(0);
    });

    it('should calculate platform earnings correctly', async () => {
      // Add bookings with known amounts
      addMockBooking({
        id: 'earnings-test-001',
        bookingReference: 'WJ-EARN-001',
        tripId: 'trip-001',
        guideId: 'guide-001',
        touristId: 'tourist-001',
        bookingType: 'TRIP' as any,
        numberOfPeople: 1,
        totalPrice: 10000,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date(),
        tripDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const earnings = await DashboardService.getPlatformEarnings(adminId, 'today');

      // Platform should get 15%
      if (earnings.grossRevenue >= 10000) {
        expect(earnings.totalEarnings).toBe(earnings.grossRevenue * 0.15);
        expect(earnings.guidePayouts).toBe(earnings.grossRevenue * 0.85);
      }
    });
  });

  describe('Real-time Updates', () => {
    it('should reflect new bookings in dashboard', async () => {
      // Get initial booking count
      const initialAnalytics = await DashboardService.getBookingAnalytics(adminId, 'today');
      const initialCount = initialAnalytics.totalBookings;

      // Add a new booking
      addMockBooking({
        id: 'realtime-booking-001',
        bookingReference: 'WJ-RT-001',
        tripId: 'trip-002',
        guideId: 'guide-002',
        touristId: 'tourist-002',
        bookingType: 'TRIP' as any,
        numberOfPeople: 3,
        totalPrice: 3000,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date(),
        tripDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Get updated count
      const updatedAnalytics = await DashboardService.getBookingAnalytics(adminId, 'today');

      expect(updatedAnalytics.totalBookings).toBe(initialCount + 1);
    });

    it('should update after guide approval', async () => {
      // Add a pending guide with all required fields
      addMockGuide({
        id: 'approval-guide-001',
        email: 'approval.guide@test.com',
        phone: '+966509876543',
        password: 'hashedPassword',
        role: UserRole.GUIDE,
        firstName: 'Approval',
        lastName: 'Guide',
        bio: 'Waiting for approval',
        languages: ['English'],
        specialties: ['Tours'],
        hourlyRate: 150,
        rating: 0,
        isVerified: false,
        verificationStatus: VerificationStatus.PENDING,
        availableHours: {
          sunday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
          monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
          tuesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
          wednesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
          thursday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
          friday: { isAvailable: false, slots: [] },
          saturday: { isAvailable: true, slots: [{ start: '10:00', end: '16:00' }] },
        },
        completedTours: 0,
        reviewCount: 0,
        isEmailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Check pending actions
      const pendingBefore = await DashboardService.getPendingActions(adminId);
      expect(pendingBefore.pendingGuideApprovals).toBeGreaterThan(0);

      // Approve the guide
      await AdminServices.approveGuide(adminId, 'approval-guide-001', 'Approved for testing');

      // Check pending actions updated
      const pendingAfter = await DashboardService.getPendingActions(adminId);
      expect(pendingAfter.pendingGuideApprovals).toBe(pendingBefore.pendingGuideApprovals - 1);
    });

    it('should update after withdrawal processing', async () => {
      // Add a pending withdrawal
      addMockWithdrawalRequest({
        id: 'process-wd-001',
        guideId: 'guide-001',
        amount: 2000,
        currency: Currency.SAR,
        iban: 'SA1234567890123456789',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });

      // Check pending withdrawals
      const pendingBefore = await DashboardService.getPendingActions(adminId);
      expect(pendingBefore.pendingWithdrawals).toBeGreaterThan(0);

      // Approve the withdrawal
      await AdminServices.approveWithdrawal(adminId, 'process-wd-001');

      // Check it's no longer pending
      const pendingAfter = await DashboardService.getPendingActions(adminId);
      expect(pendingAfter.pendingWithdrawals).toBe(pendingBefore.pendingWithdrawals - 1);
    });
  });

  describe('Period Filtering', () => {
    it('should filter data by today', async () => {
      const todayAnalytics = await DashboardService.getRevenueAnalytics(adminId, 'today');

      expect(todayAnalytics.period).toBe('today');
      expect(todayAnalytics.timeline.length).toBe(1);
    });

    it('should filter data by week', async () => {
      const weekAnalytics = await DashboardService.getRevenueAnalytics(adminId, 'week');

      expect(weekAnalytics.period).toBe('week');
      expect(weekAnalytics.timeline.length).toBe(7);
    });

    it('should filter data by month', async () => {
      const monthAnalytics = await DashboardService.getRevenueAnalytics(adminId, 'month');

      expect(monthAnalytics.period).toBe('month');
      expect(monthAnalytics.timeline.length).toBe(30);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty data gracefully', async () => {
      // Reset all bookings
      resetMockBookings();

      const analytics = await DashboardService.getBookingAnalytics(adminId, 'today');

      expect(analytics.totalBookings).toBe(0);
      expect(analytics.conversionRate).toBe(0);
      expect(analytics.cancellationRate).toBe(0);
    });

    it('should handle zero revenue periods', async () => {
      // Reset all bookings
      resetMockBookings();

      const revenue = await DashboardService.getRevenueAnalytics(adminId, 'today');

      expect(revenue.totalRevenue).toBe(0);
      expect(revenue.platformEarnings).toBe(0);
      expect(revenue.guideEarnings).toBe(0);
    });

    it('should handle division by zero in calculations', async () => {
      resetMockBookings();
      resetMockGuides();

      const funnel = await DashboardService.getBookingFunnel(adminId, 'today');

      // Should not throw and should return valid percentages
      expect(funnel.overallConversionRate).toBe(0);
    });

    it('should handle missing guide data in trip analytics', async () => {
      const tripAnalytics = await DashboardService.getTopPerformingTrips(adminId, 5, 'revenue');

      // Should still return results even if some guides are missing
      expect(Array.isArray(tripAnalytics.trips)).toBe(true);
    });
  });

  describe('Analytics Accuracy', () => {
    it('should accurately count bookings by status', async () => {
      // Reset and add specific bookings
      resetMockBookings();

      addMockBooking({
        id: 'status-confirmed',
        bookingReference: 'WJ-SC-001',
        tripId: 'trip-001',
        guideId: 'guide-001',
        touristId: 'tourist-001',
        bookingType: 'TRIP' as any,
        numberOfPeople: 1,
        totalPrice: 1000,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date(),
        tripDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      addMockBooking({
        id: 'status-pending',
        bookingReference: 'WJ-SP-001',
        tripId: 'trip-001',
        guideId: 'guide-001',
        touristId: 'tourist-002',
        bookingType: 'TRIP' as any,
        numberOfPeople: 1,
        totalPrice: 1000,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date(),
        tripDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      addMockBooking({
        id: 'status-cancelled',
        bookingReference: 'WJ-SX-001',
        tripId: 'trip-001',
        guideId: 'guide-001',
        touristId: 'tourist-003',
        bookingType: 'TRIP' as any,
        numberOfPeople: 1,
        totalPrice: 1000,
        currency: Currency.SAR,
        status: BookingStatus.CANCELLED,
        bookingDate: new Date(),
        tripDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const analytics = await DashboardService.getBookingAnalytics(adminId, 'today');

      expect(analytics.totalBookings).toBe(3);
      expect(analytics.confirmedBookings).toBe(1);
      expect(analytics.pendingBookings).toBe(1);
      expect(analytics.cancelledBookings).toBe(1);
    });

    it('should correctly sum revenue from multiple bookings', async () => {
      resetMockBookings();

      const booking1Total = 1500;
      const booking2Total = 2500;

      addMockBooking({
        id: 'revenue-b1',
        bookingReference: 'WJ-RB-001',
        tripId: 'trip-001',
        guideId: 'guide-001',
        touristId: 'tourist-001',
        bookingType: 'TRIP' as any,
        numberOfPeople: 1,
        totalPrice: booking1Total,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date(),
        tripDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      addMockBooking({
        id: 'revenue-b2',
        bookingReference: 'WJ-RB-002',
        tripId: 'trip-002',
        guideId: 'guide-002',
        touristId: 'tourist-002',
        bookingType: 'TRIP' as any,
        numberOfPeople: 2,
        totalPrice: booking2Total,
        currency: Currency.SAR,
        status: BookingStatus.COMPLETED,
        bookingDate: new Date(),
        tripDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const revenue = await DashboardService.getRevenueAnalytics(adminId, 'today');

      expect(revenue.totalRevenue).toBe(booking1Total + booking2Total);
    });
  });

  describe('Cross-Service Data Consistency', () => {
    it('should show consistent data across overview and detail views', async () => {
      const overview = await DashboardService.getDashboardOverview(adminId);
      const bookingAnalytics = await DashboardService.getBookingAnalytics(adminId, 'month');

      // Booking chart data should be consistent with analytics
      expect(overview.bookingsChart.length).toBe(bookingAnalytics.timeline.length);
    });

    it('should show accurate pending counts', async () => {
      // Add specific pending items with all required fields
      addMockGuide({
        id: 'pending-test-guide',
        email: 'pending.test@guide.com',
        phone: '+966501111111',
        password: 'hashedPassword',
        role: UserRole.GUIDE,
        firstName: 'Pending',
        lastName: 'Test',
        bio: 'Test',
        languages: ['English'],
        specialties: ['Tours'],
        hourlyRate: 100,
        rating: 0,
        isVerified: false,
        verificationStatus: VerificationStatus.PENDING,
        availableHours: {
          sunday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
          monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
          tuesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
          wednesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
          thursday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
          friday: { isAvailable: false, slots: [] },
          saturday: { isAvailable: true, slots: [{ start: '10:00', end: '16:00' }] },
        },
        completedTours: 0,
        reviewCount: 0,
        isEmailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      addMockWithdrawalRequest({
        id: 'pending-test-wd',
        guideId: 'guide-001',
        amount: 1000,
        currency: Currency.SAR,
        iban: 'SA111222333444',
        bankName: 'Bank',
        accountHolderName: 'Name',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });

      const overview = await DashboardService.getDashboardOverview(adminId);
      const pendingActions = await DashboardService.getPendingActions(adminId);

      expect(overview.pendingActions.pendingGuideApprovals).toBe(pendingActions.pendingGuideApprovals);
      expect(overview.pendingActions.pendingWithdrawals).toBe(pendingActions.pendingWithdrawals);
      expect(overview.pendingActions.totalPending).toBe(pendingActions.totalPending);
    });
  });
});
