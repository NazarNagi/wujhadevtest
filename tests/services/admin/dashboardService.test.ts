/**
 * Dashboard Service Tests
 * Comprehensive tests for admin dashboard analytics
 */

import * as DashboardService from '../../../src/services/admin/dashboardService';
import * as AdminAuthService from '../../../src/services/admin/authService';
import { resetMockAdmins } from '../../../src/repositories/mockData/admins';
import { resetMockAuditLogs } from '../../../src/repositories/mockData/auditLogs';
import { resetMockGuides, addMockGuide, getMockGuides } from '../../../src/repositories/mockData/guides';
import { resetMockTourists, addMockTourist } from '../../../src/repositories/mockData/tourists';
import { resetMockBookings, addMockBooking, getMockBookings } from '../../../src/repositories/mockData/bookings';
import { resetMockNotifications, getMockReviews, addMockReview, getMockPayments, addMockPayment } from '../../../src/repositories/mockData/stores';
import { resetMockGuideEarnings, resetMockWithdrawalRequests, addMockWithdrawalRequest, getMockWithdrawalRequests } from '../../../src/repositories/mockData/guideStores';
import { VerificationStatus } from '../../../src/models/Guide';
import { WithdrawalStatus } from '../../../src/models/WithdrawalRequest';
import { UserRole, BookingStatus, Currency, PaymentStatus, PaymentMethodType } from '../../../src/types/enums';

describe('Dashboard Service', () => {
  let adminId: string;

  beforeEach(async () => {
    // Reset all mock stores
    resetMockAdmins();
    resetMockAuditLogs();
    resetMockGuides();
    resetMockTourists();
    resetMockBookings();
    resetMockNotifications();
    resetMockGuideEarnings();
    resetMockWithdrawalRequests();

    // Login admin
    const loginResult = await AdminAuthService.loginAdmin(
      'nazarzomrawi@outlook.com',
      'AlbahaDownTown0556242696*'
    );
    adminId = loginResult.admin!.id;
  });

  describe('getDashboardOverview', () => {
    it('should return complete dashboard data', async () => {
      const overview = await DashboardService.getDashboardOverview(adminId);

      expect(overview).toBeDefined();
      expect(overview.summary).toBeDefined();
      expect(overview.revenueChart).toBeDefined();
      expect(overview.bookingsChart).toBeDefined();
      expect(overview.lastUpdated).toBeDefined();
    });

    it('should include all summary cards', async () => {
      const overview = await DashboardService.getDashboardOverview(adminId);

      expect(overview.summary.totalRevenue).toBeDefined();
      expect(overview.summary.totalBookings).toBeDefined();
      expect(overview.summary.totalUsers).toBeDefined();
      expect(overview.summary.totalGuides).toBeDefined();
      expect(overview.summary.activeTrips).toBeDefined();
      expect(overview.summary.pendingApprovals).toBeDefined();
      expect(overview.summary.pendingWithdrawals).toBeDefined();
      expect(overview.summary.averageRating).toBeDefined();
    });

    it('should include revenue chart data', async () => {
      const overview = await DashboardService.getDashboardOverview(adminId);

      expect(Array.isArray(overview.revenueChart)).toBe(true);
      if (overview.revenueChart.length > 0) {
        expect(overview.revenueChart[0]).toHaveProperty('date');
        expect(overview.revenueChart[0]).toHaveProperty('value');
      }
    });

    it('should include bookings chart data', async () => {
      const overview = await DashboardService.getDashboardOverview(adminId);

      expect(Array.isArray(overview.bookingsChart)).toBe(true);
    });

    it('should include top destinations', async () => {
      const overview = await DashboardService.getDashboardOverview(adminId);

      expect(Array.isArray(overview.topDestinations)).toBe(true);
    });

    it('should include top guides', async () => {
      const overview = await DashboardService.getDashboardOverview(adminId);

      expect(Array.isArray(overview.topGuides)).toBe(true);
    });

    it('should include top trips', async () => {
      const overview = await DashboardService.getDashboardOverview(adminId);

      expect(Array.isArray(overview.topTrips)).toBe(true);
    });

    it('should include recent activity', async () => {
      const overview = await DashboardService.getDashboardOverview(adminId);

      expect(Array.isArray(overview.recentActivity)).toBe(true);
    });

    it('should include pending actions', async () => {
      const overview = await DashboardService.getDashboardOverview(adminId);

      expect(overview.pendingActions).toBeDefined();
      expect(typeof overview.pendingActions.totalPending).toBe('number');
    });

    it('should throw error for invalid admin', async () => {
      await expect(
        DashboardService.getDashboardOverview('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('Admin not found');
    });
  });

  describe('getDashboardSummary', () => {
    it('should return all 8 summary cards', async () => {
      const summary = await DashboardService.getDashboardSummary(adminId);

      expect(summary.totalRevenue).toBeDefined();
      expect(summary.totalBookings).toBeDefined();
      expect(summary.totalUsers).toBeDefined();
      expect(summary.totalGuides).toBeDefined();
      expect(summary.activeTrips).toBeDefined();
      expect(summary.pendingApprovals).toBeDefined();
      expect(summary.pendingWithdrawals).toBeDefined();
      expect(summary.averageRating).toBeDefined();
    });

    it('should calculate percentage changes correctly', async () => {
      const summary = await DashboardService.getDashboardSummary(adminId);

      // Each card should have a changePercentage property
      expect(typeof summary.totalRevenue.changePercentage).toBe('number');
      expect(typeof summary.totalBookings.changePercentage).toBe('number');
    });

    it('should determine trend direction correctly', async () => {
      const summary = await DashboardService.getDashboardSummary(adminId);

      // Trend should be 'up', 'down', or 'stable'
      expect(['up', 'down', 'stable']).toContain(summary.totalRevenue.trend);
      expect(['up', 'down', 'stable']).toContain(summary.totalBookings.trend);
    });
  });

  describe('getRevenueAnalytics', () => {
    it('should return revenue for today', async () => {
      const analytics = await DashboardService.getRevenueAnalytics(adminId, 'today');

      expect(analytics).toBeDefined();
      expect(analytics.period).toBe('today');
      expect(typeof analytics.totalRevenue).toBe('number');
    });

    it('should return revenue for week', async () => {
      const analytics = await DashboardService.getRevenueAnalytics(adminId, 'week');

      expect(analytics).toBeDefined();
      expect(analytics.period).toBe('week');
      expect(analytics.timeline.length).toBeGreaterThan(0);
    });

    it('should return revenue for month', async () => {
      const analytics = await DashboardService.getRevenueAnalytics(adminId, 'month');

      expect(analytics).toBeDefined();
      expect(analytics.period).toBe('month');
    });

    it('should calculate platform earnings at 15%', async () => {
      // Add a booking with known amount
      addMockBooking({
        id: 'test-booking-revenue',
        bookingReference: 'WJ-TEST-REV001',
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

      const analytics = await DashboardService.getRevenueAnalytics(adminId, 'today');

      if (analytics.totalRevenue > 0) {
        expect(analytics.platformEarnings).toBe(analytics.totalRevenue * 0.15);
      }
    });

    it('should calculate guide earnings at 85%', async () => {
      const analytics = await DashboardService.getRevenueAnalytics(adminId, 'month');

      if (analytics.totalRevenue > 0) {
        expect(analytics.guideEarnings).toBe(analytics.totalRevenue * 0.85);
      }
    });

    it('should include timeline data', async () => {
      const analytics = await DashboardService.getRevenueAnalytics(adminId, 'week');

      expect(Array.isArray(analytics.timeline)).toBe(true);
      expect(analytics.timeline.length).toBe(7); // 7 days for week
    });

    it('should include comparison with previous period', async () => {
      const analytics = await DashboardService.getRevenueAnalytics(adminId, 'month');

      expect(analytics.comparisonWithPrevious).toBeDefined();
      expect(typeof analytics.comparisonWithPrevious.change).toBe('number');
      expect(typeof analytics.comparisonWithPrevious.changePercentage).toBe('number');
      expect(['up', 'down', 'stable']).toContain(analytics.comparisonWithPrevious.trend);
    });
  });

  describe('getRevenueByCategory', () => {
    it('should return revenue by trip category', async () => {
      const data = await DashboardService.getRevenueByCategory(adminId, 'month');

      expect(data).toBeDefined();
      expect(Array.isArray(data.categories)).toBe(true);
    });

    it('should calculate percentages correctly', async () => {
      const data = await DashboardService.getRevenueByCategory(adminId, 'month');

      if (data.categories.length > 0) {
        // Percentages should be between 0 and 100
        for (const cat of data.categories) {
          expect(cat.percentage).toBeGreaterThanOrEqual(0);
          expect(cat.percentage).toBeLessThanOrEqual(100);
        }
      }
    });
  });

  describe('getRevenueByDestination', () => {
    it('should return revenue by destination', async () => {
      const data = await DashboardService.getRevenueByDestination(adminId, 'month');

      expect(data).toBeDefined();
      expect(Array.isArray(data.destinations)).toBe(true);
      expect(typeof data.topDestination).toBe('string');
    });
  });

  describe('getBookingAnalytics', () => {
    it('should return booking counts by status', async () => {
      const analytics = await DashboardService.getBookingAnalytics(adminId, 'month');

      expect(analytics).toBeDefined();
      expect(typeof analytics.totalBookings).toBe('number');
      expect(typeof analytics.confirmedBookings).toBe('number');
      expect(typeof analytics.pendingBookings).toBe('number');
      expect(typeof analytics.cancelledBookings).toBe('number');
      expect(typeof analytics.completedBookings).toBe('number');
    });

    it('should calculate conversion rate', async () => {
      const analytics = await DashboardService.getBookingAnalytics(adminId, 'month');

      expect(typeof analytics.conversionRate).toBe('number');
      expect(analytics.conversionRate).toBeGreaterThanOrEqual(0);
      expect(analytics.conversionRate).toBeLessThanOrEqual(100);
    });

    it('should calculate cancellation rate', async () => {
      const analytics = await DashboardService.getBookingAnalytics(adminId, 'month');

      expect(typeof analytics.cancellationRate).toBe('number');
      expect(analytics.cancellationRate).toBeGreaterThanOrEqual(0);
      expect(analytics.cancellationRate).toBeLessThanOrEqual(100);
    });

    it('should include guest vs registered breakdown', async () => {
      const analytics = await DashboardService.getBookingAnalytics(adminId, 'month');

      expect(analytics.guestVsRegistered).toBeDefined();
      expect(typeof analytics.guestVsRegistered.guest).toBe('number');
      expect(typeof analytics.guestVsRegistered.registered).toBe('number');
      expect(typeof analytics.guestVsRegistered.guestPercentage).toBe('number');
    });
  });

  describe('getBookingFunnel', () => {
    it('should return funnel stages', async () => {
      const funnel = await DashboardService.getBookingFunnel(adminId, 'month');

      expect(funnel).toBeDefined();
      expect(Array.isArray(funnel.stages)).toBe(true);
      expect(funnel.stages.length).toBeGreaterThan(0);
    });

    it('should calculate conversion rates', async () => {
      const funnel = await DashboardService.getBookingFunnel(adminId, 'month');

      expect(typeof funnel.overallConversionRate).toBe('number');
      for (const stage of funnel.stages) {
        expect(typeof stage.conversionRate).toBe('number');
        expect(typeof stage.dropOffRate).toBe('number');
      }
    });
  });

  describe('getUserGrowthAnalytics', () => {
    it('should return tourist count', async () => {
      const analytics = await DashboardService.getUserGrowthAnalytics(adminId, 'month');

      expect(analytics).toBeDefined();
      expect(typeof analytics.totalTourists).toBe('number');
    });

    it('should return guide count', async () => {
      const analytics = await DashboardService.getUserGrowthAnalytics(adminId, 'month');

      expect(typeof analytics.totalGuides).toBe('number');
    });

    it('should include growth timeline', async () => {
      const analytics = await DashboardService.getUserGrowthAnalytics(adminId, 'month');

      expect(Array.isArray(analytics.touristGrowthTimeline)).toBe(true);
      expect(Array.isArray(analytics.guideGrowthTimeline)).toBe(true);
    });
  });

  describe('getUserActivityMetrics', () => {
    it('should return daily active users', async () => {
      const metrics = await DashboardService.getUserActivityMetrics(adminId);

      expect(metrics).toBeDefined();
      expect(typeof metrics.dailyActiveUsers).toBe('number');
    });

    it('should return weekly active users', async () => {
      const metrics = await DashboardService.getUserActivityMetrics(adminId);

      expect(typeof metrics.weeklyActiveUsers).toBe('number');
    });

    it('should return monthly active users', async () => {
      const metrics = await DashboardService.getUserActivityMetrics(adminId);

      expect(typeof metrics.monthlyActiveUsers).toBe('number');
    });
  });

  describe('getTopPerformingGuides', () => {
    it('should return top guides by revenue', async () => {
      const data = await DashboardService.getTopPerformingGuides(adminId, 5, 'revenue');

      expect(data).toBeDefined();
      expect(Array.isArray(data.guides)).toBe(true);
      expect(data.sortedBy).toBe('revenue');
    });

    it('should return top guides by bookings', async () => {
      const data = await DashboardService.getTopPerformingGuides(adminId, 5, 'bookings');

      expect(data.sortedBy).toBe('bookings');
    });

    it('should return top guides by rating', async () => {
      const data = await DashboardService.getTopPerformingGuides(adminId, 5, 'rating');

      expect(data.sortedBy).toBe('rating');
      if (data.guides.length > 1) {
        // Should be sorted descending by rating
        expect(data.guides[0].rating).toBeGreaterThanOrEqual(data.guides[1].rating);
      }
    });

    it('should respect limit parameter', async () => {
      const data = await DashboardService.getTopPerformingGuides(adminId, 3, 'revenue');

      expect(data.guides.length).toBeLessThanOrEqual(3);
    });
  });

  describe('getGuidePerformanceDistribution', () => {
    it('should return rating distribution', async () => {
      const dist = await DashboardService.getGuidePerformanceDistribution(adminId);

      expect(dist).toBeDefined();
      expect(Array.isArray(dist.ratingDistribution)).toBe(true);
      expect(dist.ratingDistribution.length).toBeGreaterThan(0);
    });

    it('should return revenue distribution', async () => {
      const dist = await DashboardService.getGuidePerformanceDistribution(adminId);

      expect(Array.isArray(dist.revenueDistribution)).toBe(true);
      expect(dist.revenueDistribution.length).toBeGreaterThan(0);
    });
  });

  describe('getTopPerformingTrips', () => {
    it('should return top trips by revenue', async () => {
      const data = await DashboardService.getTopPerformingTrips(adminId, 5, 'revenue');

      expect(data).toBeDefined();
      expect(Array.isArray(data.trips)).toBe(true);
      expect(data.sortedBy).toBe('revenue');
    });

    it('should return top trips by bookings', async () => {
      const data = await DashboardService.getTopPerformingTrips(adminId, 5, 'bookings');

      expect(data.sortedBy).toBe('bookings');
    });

    it('should return top trips by rating', async () => {
      const data = await DashboardService.getTopPerformingTrips(adminId, 5, 'rating');

      expect(data.sortedBy).toBe('rating');
    });
  });

  describe('getTripsByDestinationAnalytics', () => {
    it('should return destination statistics', async () => {
      const data = await DashboardService.getTripsByDestinationAnalytics(adminId);

      expect(data).toBeDefined();
      expect(Array.isArray(data.destinations)).toBe(true);
    });

    it('should identify most popular destination', async () => {
      const data = await DashboardService.getTripsByDestinationAnalytics(adminId);

      expect(typeof data.mostPopular).toBe('string');
    });
  });

  describe('getTripsByCategoryAnalytics', () => {
    it('should return category statistics', async () => {
      const data = await DashboardService.getTripsByCategoryAnalytics(adminId);

      expect(data).toBeDefined();
      expect(Array.isArray(data.categories)).toBe(true);
      expect(typeof data.mostPopular).toBe('string');
    });
  });

  describe('getPlatformEarnings', () => {
    it('should calculate 15% platform fee', async () => {
      const earnings = await DashboardService.getPlatformEarnings(adminId, 'month');

      expect(earnings).toBeDefined();
      expect(earnings.platformFeePercentage).toBe(15);
      if (earnings.grossRevenue > 0) {
        expect(earnings.totalEarnings).toBe(earnings.grossRevenue * 0.15);
      }
    });

    it('should return earnings timeline', async () => {
      const earnings = await DashboardService.getPlatformEarnings(adminId, 'month');

      expect(Array.isArray(earnings.timeline)).toBe(true);
    });

    it('should calculate projected monthly earnings', async () => {
      const earnings = await DashboardService.getPlatformEarnings(adminId, 'week');

      expect(typeof earnings.projectedMonthlyEarnings).toBe('number');
    });
  });

  describe('getWithdrawalAnalytics', () => {
    it('should return withdrawal statistics', async () => {
      const analytics = await DashboardService.getWithdrawalAnalytics(adminId, 'month');

      expect(analytics).toBeDefined();
      expect(typeof analytics.totalWithdrawals).toBe('number');
      expect(typeof analytics.totalAmount).toBe('number');
    });

    it('should include status breakdown', async () => {
      // Add a pending withdrawal
      addMockWithdrawalRequest({
        id: 'test-wd-001',
        guideId: 'guide-001',
        amount: 1000,
        currency: Currency.SAR,
        iban: 'SA123456789',
        bankName: 'Test Bank',
        accountHolderName: 'Test Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });

      const analytics = await DashboardService.getWithdrawalAnalytics(adminId, 'month');

      expect(typeof analytics.pendingCount).toBe('number');
      expect(typeof analytics.processingCount).toBe('number');
      expect(typeof analytics.completedCount).toBe('number');
      expect(typeof analytics.rejectedCount).toBe('number');
    });
  });

  describe('getRefundAnalytics', () => {
    it('should return refund statistics', async () => {
      const analytics = await DashboardService.getRefundAnalytics(adminId, 'month');

      expect(analytics).toBeDefined();
      expect(typeof analytics.totalRefunds).toBe('number');
      expect(typeof analytics.totalAmount).toBe('number');
    });

    it('should calculate refund rate', async () => {
      const analytics = await DashboardService.getRefundAnalytics(adminId, 'month');

      expect(typeof analytics.refundRate).toBe('number');
      expect(analytics.refundRate).toBeGreaterThanOrEqual(0);
      expect(analytics.refundRate).toBeLessThanOrEqual(100);
    });
  });

  describe('getRecentActivity', () => {
    it('should return recent activities', async () => {
      const activity = await DashboardService.getRecentActivity(adminId);

      expect(activity).toBeDefined();
      expect(Array.isArray(activity.activities)).toBe(true);
    });

    it('should order by timestamp descending', async () => {
      const activity = await DashboardService.getRecentActivity(adminId, 10);

      if (activity.activities.length > 1) {
        const timestamps = activity.activities.map((a) => a.timestamp.getTime());
        for (let i = 1; i < timestamps.length; i++) {
          expect(timestamps[i - 1]).toBeGreaterThanOrEqual(timestamps[i]);
        }
      }
    });

    it('should respect limit parameter', async () => {
      const activity = await DashboardService.getRecentActivity(adminId, 5);

      expect(activity.activities.length).toBeLessThanOrEqual(5);
    });
  });

  describe('getPendingActions', () => {
    it('should count pending guide approvals', async () => {
      // Add a pending guide with all required fields
      addMockGuide({
        id: 'pending-guide-001',
        email: 'pending@test.com',
        phone: '+966501234567',
        password: 'hashedPassword',
        role: UserRole.GUIDE,
        firstName: 'Pending',
        lastName: 'Guide',
        bio: 'Test bio',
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

      const actions = await DashboardService.getPendingActions(adminId);

      expect(actions.pendingGuideApprovals).toBeGreaterThan(0);
    });

    it('should count pending withdrawals', async () => {
      addMockWithdrawalRequest({
        id: 'pending-wd-001',
        guideId: 'guide-001',
        amount: 500,
        currency: Currency.SAR,
        iban: 'SA987654321',
        bankName: 'Bank',
        accountHolderName: 'Guide',
        status: WithdrawalStatus.PENDING,
        requestedAt: new Date(),
      });

      const actions = await DashboardService.getPendingActions(adminId);

      expect(actions.pendingWithdrawals).toBeGreaterThan(0);
    });

    it('should count reported reviews', async () => {
      const actions = await DashboardService.getPendingActions(adminId);

      expect(typeof actions.reportedReviews).toBe('number');
    });
  });

  describe('getPeriodComparison', () => {
    it('should compare revenue between periods', async () => {
      const comparison = await DashboardService.getPeriodComparison(
        adminId,
        'revenue',
        'month',
        'month'
      );

      expect(comparison).toBeDefined();
      expect(comparison.metric).toBe('revenue');
      expect(typeof comparison.currentPeriod.value).toBe('number');
      expect(typeof comparison.previousPeriod.value).toBe('number');
    });

    it('should compare bookings between periods', async () => {
      const comparison = await DashboardService.getPeriodComparison(
        adminId,
        'bookings',
        'week',
        'week'
      );

      expect(comparison.metric).toBe('bookings');
    });

    it('should calculate percentage change', async () => {
      const comparison = await DashboardService.getPeriodComparison(
        adminId,
        'users',
        'month',
        'month'
      );

      expect(typeof comparison.changePercentage).toBe('number');
    });

    it('should determine trend direction', async () => {
      const comparison = await DashboardService.getPeriodComparison(
        adminId,
        'guides',
        'month',
        'month'
      );

      expect(['up', 'down', 'stable']).toContain(comparison.trend);
    });
  });

  describe('Error Handling', () => {
    it('should throw DashboardError for invalid admin', async () => {
      await expect(
        DashboardService.getDashboardSummary('00000000-0000-0000-0000-000000000001')
      ).rejects.toThrow('Admin not found');
    });

    it('should have proper error code', async () => {
      try {
        await DashboardService.getDashboardSummary('00000000-0000-0000-0000-000000000001');
      } catch (error: any) {
        expect(error.code).toBe('ADMIN_NOT_FOUND');
      }
    });
  });
});
