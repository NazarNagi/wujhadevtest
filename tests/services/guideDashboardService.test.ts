/**
 * Tests for Guide Dashboard Service
 */

import {
  getDashboardStats,
  getPerformanceMetrics,
  getBookingTrends,
  getPopularTrips,
  getRevenueChart,
  DashboardError,
} from '../../src/services/guide/dashboardService';
import { resetMockGuides } from '../../src/repositories/mockData/guides';

describe('Guide Dashboard Service', () => {
  beforeEach(() => {
    resetMockGuides();
  });

  describe('getDashboardStats', () => {
    it('should return dashboard statistics for existing guide', async () => {
      const stats = await getDashboardStats('guide-001');

      expect(stats).toBeDefined();
      expect(typeof stats.totalTrips).toBe('number');
      expect(typeof stats.publishedTrips).toBe('number');
      expect(typeof stats.draftTrips).toBe('number');
      expect(typeof stats.totalBookings).toBe('number');
      expect(typeof stats.pendingBookings).toBe('number');
      expect(typeof stats.upcomingBookings).toBe('number');
      expect(typeof stats.completedBookings).toBe('number');
      expect(typeof stats.totalEarnings).toBe('number');
      expect(typeof stats.pendingEarnings).toBe('number');
      expect(typeof stats.availableBalance).toBe('number');
      expect(typeof stats.averageRating).toBe('number');
      expect(typeof stats.totalReviews).toBe('number');
      expect(typeof stats.unreadNotifications).toBe('number');
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getDashboardStats('non-existent-guide')).rejects.toThrow(DashboardError);
    });
  });

  describe('getPerformanceMetrics', () => {
    it('should return performance metrics for week period', async () => {
      const metrics = await getPerformanceMetrics('guide-001', 'week');

      expect(metrics).toBeDefined();
      expect(metrics.period).toBe('week');
      expect(typeof metrics.bookingCount).toBe('number');
      expect(typeof metrics.bookingChange).toBe('number');
      expect(typeof metrics.revenue).toBe('number');
      expect(typeof metrics.revenueChange).toBe('number');
      expect(typeof metrics.averageRating).toBe('number');
      expect(typeof metrics.ratingChange).toBe('number');
      expect(typeof metrics.responseRate).toBe('number');
      expect(typeof metrics.completionRate).toBe('number');
    });

    it('should return performance metrics for month period', async () => {
      const metrics = await getPerformanceMetrics('guide-001', 'month');

      expect(metrics.period).toBe('month');
    });

    it('should return performance metrics for year period', async () => {
      const metrics = await getPerformanceMetrics('guide-001', 'year');

      expect(metrics.period).toBe('year');
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getPerformanceMetrics('non-existent-guide', 'week')).rejects.toThrow(DashboardError);
    });
  });

  describe('getBookingTrends', () => {
    it('should return booking trends for week period', async () => {
      const trends = await getBookingTrends('guide-001', 'week');

      expect(trends).toBeDefined();
      expect(trends.period).toBe('week');
      expect(Array.isArray(trends.data)).toBe(true);
      expect(trends.data.length).toBe(7); // 7 days in a week
    });

    it('should return booking trends for month period', async () => {
      const trends = await getBookingTrends('guide-001', 'month');

      expect(trends.period).toBe('month');
      expect(trends.data.length).toBe(4); // ~4 weeks in a month
    });

    it('should return booking trends for year period', async () => {
      const trends = await getBookingTrends('guide-001', 'year');

      expect(trends.period).toBe('year');
      expect(trends.data.length).toBe(12); // 12 months in a year
    });

    it('should include bookings and revenue in trend data', async () => {
      const trends = await getBookingTrends('guide-001', 'week');

      trends.data.forEach((dataPoint) => {
        expect(typeof dataPoint.date).toBe('string');
        expect(typeof dataPoint.bookings).toBe('number');
        expect(typeof dataPoint.revenue).toBe('number');
      });
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getBookingTrends('non-existent-guide', 'week')).rejects.toThrow(DashboardError);
    });
  });

  describe('getPopularTrips', () => {
    it('should return popular trips sorted by rating', async () => {
      const popularTrips = await getPopularTrips('guide-001', 5);

      expect(Array.isArray(popularTrips)).toBe(true);
      expect(popularTrips.length).toBeLessThanOrEqual(5);

      // Check trips are sorted by rating (descending)
      for (let i = 1; i < popularTrips.length; i++) {
        expect(popularTrips[i - 1].rating).toBeGreaterThanOrEqual(popularTrips[i].rating);
      }
    });

    it('should only return published trips', async () => {
      const popularTrips = await getPopularTrips('guide-001', 10);

      popularTrips.forEach((trip) => {
        expect(trip.status).toBe('PUBLISHED');
      });
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getPopularTrips('non-existent-guide', 5)).rejects.toThrow(DashboardError);
    });
  });

  describe('getRevenueChart', () => {
    it('should return revenue chart data for week period', async () => {
      const revenueData = await getRevenueChart('guide-001', 'week');

      expect(revenueData).toBeDefined();
      expect(revenueData.period).toBe('week');
      expect(Array.isArray(revenueData.labels)).toBe(true);
      expect(Array.isArray(revenueData.earnings)).toBe(true);
      expect(Array.isArray(revenueData.withdrawals)).toBe(true);
      expect(revenueData.labels.length).toBe(7);
      expect(revenueData.earnings.length).toBe(7);
      expect(revenueData.withdrawals.length).toBe(7);
      expect(revenueData.currency).toBe('SAR');
    });

    it('should return revenue chart data for month period', async () => {
      const revenueData = await getRevenueChart('guide-001', 'month');

      expect(revenueData.period).toBe('month');
      expect(revenueData.labels.length).toBe(4);
    });

    it('should return revenue chart data for year period', async () => {
      const revenueData = await getRevenueChart('guide-001', 'year');

      expect(revenueData.period).toBe('year');
      expect(revenueData.labels.length).toBe(12);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getRevenueChart('non-existent-guide', 'week')).rejects.toThrow(DashboardError);
    });
  });
});
