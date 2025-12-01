/**
 * Dashboard Service for Guide
 * Handles guide dashboard statistics and analytics
 */

import { Trip } from '../../models/Trip';
import { TripStatus, BookingStatus, Currency } from '../../types/enums';
import {
  GuideDashboard,
  PerformanceMetrics,
  BookingTrends,
  RevenueData,
} from '../../types/dto/guide';
import { getMockGuideById } from '../../repositories/mockData/guides';
import { getMockTripsByGuide } from '../../repositories/mockData/trips';
import { getMockBookings } from '../../repositories/mockData/bookings';
import { getMockReviewsByGuide, getMockNotificationsByUser } from '../../repositories/mockData/stores';
import {
  getMockGuideEarnings,
  getMockTransactionsByGuide,
} from '../../repositories/mockData/guideStores';
import { TransactionType } from '../../models/Transaction';

/**
 * Custom error class for dashboard errors
 */
export class DashboardError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'DashboardError';
  }
}

/**
 * Gets dashboard statistics for a guide
 * @param guideId - Guide ID
 * @returns Dashboard statistics
 */
export async function getDashboardStats(guideId: string): Promise<GuideDashboard> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new DashboardError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Get trips
  const trips = getMockTripsByGuide(guideId);
  const publishedTrips = trips.filter((t) => t.status === TripStatus.PUBLISHED);
  const draftTrips = trips.filter((t) => t.status === TripStatus.DRAFT);

  // Get bookings for guide's trips
  const tripIds = trips.map((t) => t.id);
  const bookings = getMockBookings().filter((b) => tripIds.includes(b.tripId));

  const pendingBookings = bookings.filter((b) => b.status === BookingStatus.PENDING);
  const upcomingBookings = bookings.filter(
    (b) => b.status === BookingStatus.CONFIRMED && new Date(b.tripDate) > new Date()
  );
  const completedBookings = bookings.filter((b) => b.status === BookingStatus.COMPLETED);

  // Get reviews
  const reviews = getMockReviewsByGuide(guideId);

  // Get earnings
  const earnings = getMockGuideEarnings(guideId);

  // Get unread notifications
  const notifications = getMockNotificationsByUser(guideId);
  const unreadNotifications = notifications.filter((n) => !n.isRead).length;

  return {
    totalTrips: trips.length,
    publishedTrips: publishedTrips.length,
    draftTrips: draftTrips.length,
    totalBookings: bookings.length,
    pendingBookings: pendingBookings.length,
    upcomingBookings: upcomingBookings.length,
    completedBookings: completedBookings.length,
    totalEarnings: earnings?.totalEarnings || 0,
    pendingEarnings: earnings?.pendingEarnings || 0,
    availableBalance: earnings?.availableBalance || 0,
    averageRating: guide.rating,
    totalReviews: reviews.length,
    unreadNotifications,
  };
}

/**
 * Gets performance metrics for a period
 * @param guideId - Guide ID
 * @param period - Time period
 * @returns Performance metrics
 */
export async function getPerformanceMetrics(
  guideId: string,
  period: 'week' | 'month' | 'year'
): Promise<PerformanceMetrics> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new DashboardError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Calculate date range
  const now = new Date();
  const currentStart = new Date();
  const previousStart = new Date();

  switch (period) {
    case 'week':
      currentStart.setDate(now.getDate() - 7);
      previousStart.setDate(now.getDate() - 14);
      break;
    case 'month':
      currentStart.setMonth(now.getMonth() - 1);
      previousStart.setMonth(now.getMonth() - 2);
      break;
    case 'year':
      currentStart.setFullYear(now.getFullYear() - 1);
      previousStart.setFullYear(now.getFullYear() - 2);
      break;
  }

  // Get trips and bookings
  const trips = getMockTripsByGuide(guideId);
  const tripIds = trips.map((t) => t.id);
  const bookings = getMockBookings().filter((b) => tripIds.includes(b.tripId));

  // Current period stats
  const currentBookings = bookings.filter(
    (b) => new Date(b.bookingDate) >= currentStart && new Date(b.bookingDate) <= now
  );
  const currentCompleted = currentBookings.filter((b) => b.status === BookingStatus.COMPLETED);
  const currentRevenue = currentCompleted.reduce((sum, b) => sum + b.totalPrice, 0);

  // Previous period stats
  const previousBookings = bookings.filter(
    (b) => new Date(b.bookingDate) >= previousStart && new Date(b.bookingDate) < currentStart
  );
  const previousCompleted = previousBookings.filter((b) => b.status === BookingStatus.COMPLETED);
  const previousRevenue = previousCompleted.reduce((sum, b) => sum + b.totalPrice, 0);

  // Calculate changes
  const bookingChange =
    previousBookings.length > 0
      ? ((currentBookings.length - previousBookings.length) / previousBookings.length) * 100
      : 0;

  const revenueChange =
    previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0;

  // Get reviews for current period
  const reviews = getMockReviewsByGuide(guideId);
  const currentReviews = reviews.filter(
    (r) => new Date(r.createdAt) >= currentStart && new Date(r.createdAt) <= now
  );
  const currentRating =
    currentReviews.length > 0
      ? currentReviews.reduce((sum, r) => sum + r.rating, 0) / currentReviews.length
      : guide.rating;

  const previousReviews = reviews.filter(
    (r) => new Date(r.createdAt) >= previousStart && new Date(r.createdAt) < currentStart
  );
  const previousRating =
    previousReviews.length > 0
      ? previousReviews.reduce((sum, r) => sum + r.rating, 0) / previousReviews.length
      : guide.rating;

  const ratingChange = previousRating > 0 ? currentRating - previousRating : 0;

  // Calculate response rate and completion rate
  const reviewsWithResponse = reviews.filter((r) => r.guideResponse).length;
  const responseRate = reviews.length > 0 ? (reviewsWithResponse / reviews.length) * 100 : 100;

  const completionRate =
    currentBookings.length > 0 ? (currentCompleted.length / currentBookings.length) * 100 : 100;

  return {
    period,
    bookingCount: currentBookings.length,
    bookingChange: Math.round(bookingChange),
    revenue: currentRevenue,
    revenueChange: Math.round(revenueChange),
    averageRating: Math.round(currentRating * 10) / 10,
    ratingChange: Math.round(ratingChange * 10) / 10,
    responseRate: Math.round(responseRate),
    completionRate: Math.round(completionRate),
  };
}

/**
 * Gets booking trends for a period
 * @param guideId - Guide ID
 * @param period - Time period
 * @returns Booking trends
 */
export async function getBookingTrends(
  guideId: string,
  period: 'week' | 'month' | 'year'
): Promise<BookingTrends> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new DashboardError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Get trips and bookings
  const trips = getMockTripsByGuide(guideId);
  const tripIds = trips.map((t) => t.id);
  const bookings = getMockBookings().filter((b) => tripIds.includes(b.tripId));

  // Generate data points based on period
  const now = new Date();
  const data: BookingTrends['data'] = [];

  let intervals: number;
  let intervalMs: number;
  let dateFormat: Intl.DateTimeFormatOptions;

  switch (period) {
    case 'week':
      intervals = 7;
      intervalMs = 24 * 60 * 60 * 1000; // 1 day
      dateFormat = { weekday: 'short' };
      break;
    case 'month':
      intervals = 4;
      intervalMs = 7 * 24 * 60 * 60 * 1000; // 1 week
      dateFormat = { month: 'short', day: 'numeric' };
      break;
    case 'year':
      intervals = 12;
      intervalMs = 30 * 24 * 60 * 60 * 1000; // ~1 month
      dateFormat = { month: 'short' };
      break;
  }

  for (let i = intervals - 1; i >= 0; i--) {
    const startDate = new Date(now.getTime() - i * intervalMs);
    const endDate = new Date(startDate.getTime() + intervalMs);

    const periodBookings = bookings.filter((b) => {
      const bookingDate = new Date(b.bookingDate);
      return bookingDate >= startDate && bookingDate < endDate;
    });

    const periodRevenue = periodBookings
      .filter((b) => b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED)
      .reduce((sum, b) => sum + b.totalPrice, 0);

    data.push({
      date: startDate.toLocaleDateString('en-US', dateFormat),
      bookings: periodBookings.length,
      revenue: periodRevenue,
    });
  }

  return { period, data };
}

/**
 * Gets popular trips for a guide
 * @param guideId - Guide ID
 * @param limit - Number of trips to return
 * @returns List of popular trips
 */
export async function getPopularTrips(guideId: string, limit: number): Promise<Trip[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new DashboardError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const trips = getMockTripsByGuide(guideId);

  // Sort by rating and review count
  const sortedTrips = trips
    .filter((t) => t.status === TripStatus.PUBLISHED)
    .sort((a, b) => {
      // Primary sort by rating, secondary by review count
      if (b.rating !== a.rating) {
        return b.rating - a.rating;
      }
      return b.reviewCount - a.reviewCount;
    });

  return sortedTrips.slice(0, limit);
}

/**
 * Gets revenue chart data for a period
 * @param guideId - Guide ID
 * @param period - Time period
 * @returns Revenue chart data
 */
export async function getRevenueChart(
  guideId: string,
  period: 'week' | 'month' | 'year'
): Promise<RevenueData> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new DashboardError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const transactions = getMockTransactionsByGuide(guideId);

  // Generate data points based on period
  const now = new Date();
  const labels: string[] = [];
  const earnings: number[] = [];
  const withdrawals: number[] = [];

  let intervals: number;
  let intervalMs: number;
  let dateFormat: Intl.DateTimeFormatOptions;

  switch (period) {
    case 'week':
      intervals = 7;
      intervalMs = 24 * 60 * 60 * 1000;
      dateFormat = { weekday: 'short' };
      break;
    case 'month':
      intervals = 4;
      intervalMs = 7 * 24 * 60 * 60 * 1000;
      dateFormat = { month: 'short', day: 'numeric' };
      break;
    case 'year':
      intervals = 12;
      intervalMs = 30 * 24 * 60 * 60 * 1000;
      dateFormat = { month: 'short' };
      break;
  }

  for (let i = intervals - 1; i >= 0; i--) {
    const startDate = new Date(now.getTime() - i * intervalMs);
    const endDate = new Date(startDate.getTime() + intervalMs);

    const periodTransactions = transactions.filter((t) => {
      const txDate = new Date(t.createdAt);
      return txDate >= startDate && txDate < endDate;
    });

    const periodEarnings = periodTransactions
      .filter((t) => t.type === TransactionType.EARNING)
      .reduce((sum, t) => sum + t.amount, 0);

    const periodWithdrawals = Math.abs(
      periodTransactions
        .filter((t) => t.type === TransactionType.WITHDRAWAL)
        .reduce((sum, t) => sum + t.amount, 0)
    );

    labels.push(startDate.toLocaleDateString('en-US', dateFormat));
    earnings.push(periodEarnings);
    withdrawals.push(periodWithdrawals);
  }

  return {
    period,
    labels,
    earnings,
    withdrawals,
    currency: Currency.SAR,
  };
}
