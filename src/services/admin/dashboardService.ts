/**
 * Admin Dashboard Service
 * Provides comprehensive platform analytics and KPIs
 */

import {
  AnalyticsPeriod,
  ComparisonMetric,
  TrendDirection,
  SummaryCard,
  DashboardSummary,
  DashboardOverview,
  ChartDataPoint,
  RevenueAnalytics,
  RevenueByCategoryData,
  RevenueByDestinationData,
  BookingAnalytics,
  BookingFunnelData,
  StatusCount,
  UserGrowthAnalytics,
  UserActivityMetrics,
  TopGuideItem,
  TopGuidesData,
  GuidePerformanceDistribution,
  TopTripItem,
  TopTripsData,
  DestinationStat,
  DestinationAnalyticsData,
  CategoryAnalyticsData,
  PlatformEarningsData,
  WithdrawalAnalyticsData,
  RefundAnalyticsData,
  ActivityItem,
  RecentActivityData,
  PendingActionsData,
  PeriodComparisonData,
} from '../../types/dto/admin/dashboard';
import { Currency, BookingStatus, PaymentStatus } from '../../types/enums';
import { getMockAdminById } from '../../repositories/mockData/admins';
import { getMockTourists } from '../../repositories/mockData/tourists';
import { getMockGuides } from '../../repositories/mockData/guides';
import { getMockTrips } from '../../repositories/mockData/trips';
import { getMockBookings } from '../../repositories/mockData/bookings';
import { getMockReviews, getMockPayments } from '../../repositories/mockData/stores';
import { getMockWithdrawalRequests, getMockGuideEarnings } from '../../repositories/mockData/guideStores';
import { VerificationStatus } from '../../models/Guide';
import { WithdrawalStatus } from '../../models/WithdrawalRequest';

/** Platform fee percentage (guide gets 85%, platform gets 15%) */
const PLATFORM_FEE_PERCENTAGE = 15;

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
 * Verify that the given ID belongs to a valid admin
 * @param adminId - Admin ID to verify
 * @throws DashboardError if admin is not found
 */
function verifyAdmin(adminId: string): void {
  const admin = getMockAdminById(adminId);
  if (!admin) {
    throw new DashboardError('Admin not found', 'ADMIN_NOT_FOUND');
  }
  if (!admin.isActive) {
    throw new DashboardError('Admin account is deactivated', 'ADMIN_DEACTIVATED');
  }
}

/**
 * Get date range for a given analytics period
 * @param period - Analytics period
 * @returns Start and end dates for the period
 */
function getDateRangeForPeriod(period: AnalyticsPeriod): { start: Date; end: Date } {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  switch (period) {
    case 'today':
      // Start is already set to today's beginning
      break;
    case 'week':
      start.setDate(start.getDate() - 7);
      break;
    case 'month':
      start.setMonth(start.getMonth() - 1);
      break;
    case 'quarter':
      start.setMonth(start.getMonth() - 3);
      break;
    case 'year':
      start.setFullYear(start.getFullYear() - 1);
      break;
    case 'custom':
      // For custom, return last 30 days as default
      start.setDate(start.getDate() - 30);
      break;
  }

  return { start, end };
}

/**
 * Get previous period date range for comparison
 * @param period - Current analytics period
 * @returns Start and end dates for the previous period
 */
function getPreviousPeriodRange(period: AnalyticsPeriod): { start: Date; end: Date } {
  const currentRange = getDateRangeForPeriod(period);
  const periodDuration = currentRange.end.getTime() - currentRange.start.getTime();

  const end = new Date(currentRange.start.getTime() - 1);
  const start = new Date(end.getTime() - periodDuration);

  return { start, end };
}

/**
 * Format currency amount with proper symbol
 * @param amount - Amount to format
 * @param currency - Currency type
 * @returns Formatted currency string
 */
function formatCurrency(amount: number, currency: Currency): string {
  const symbol = currency === Currency.SAR ? 'SAR' : '$';
  return `${symbol} ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Calculate trend direction based on current vs previous values
 * @param current - Current period value
 * @param previous - Previous period value
 * @returns Trend direction
 */
function calculateTrend(current: number, previous: number): TrendDirection {
  if (previous === 0) {
    return current > 0 ? 'up' : 'stable';
  }
  const change = ((current - previous) / previous) * 100;
  if (change > 1) return 'up';
  if (change < -1) return 'down';
  return 'stable';
}

/**
 * Calculate percentage change between two values
 * @param current - Current value
 * @param previous - Previous value
 * @returns Percentage change
 */
function calculatePercentageChange(current: number, previous: number): number {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return ((current - previous) / previous) * 100;
}

/**
 * Generate timeline data points for the last N days
 * @param days - Number of days
 * @param dataFn - Function to get value for a date
 * @returns Array of chart data points
 */
function generateTimelineData(days: number, dataFn: (date: Date) => number): ChartDataPoint[] {
  const points: ChartDataPoint[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    points.push({
      date: date.toISOString().split('T')[0],
      value: dataFn(date),
      label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    });
  }

  return points;
}

/**
 * Check if a date is within a range
 * @param date - Date to check
 * @param start - Range start
 * @param end - Range end
 * @returns True if date is within range
 */
function isDateInRange(date: Date, start: Date, end: Date): boolean {
  return date >= start && date <= end;
}

/**
 * Check if two dates are on the same day
 * @param date1 - First date
 * @param date2 - Second date
 * @returns True if same day
 */
function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

// ============================================================================
// MAIN DASHBOARD FUNCTIONS
// ============================================================================

/**
 * Get complete dashboard overview
 * @param adminId - Admin ID
 * @returns Dashboard overview with all key metrics
 */
export async function getDashboardOverview(adminId: string): Promise<DashboardOverview> {
  verifyAdmin(adminId);

  const summary = await getDashboardSummary(adminId);
  const revenueAnalytics = await getRevenueAnalytics(adminId, 'month');
  const bookingAnalytics = await getBookingAnalytics(adminId, 'month');
  const destinationAnalytics = await getTripsByDestinationAnalytics(adminId);
  const topGuidesData = await getTopPerformingGuides(adminId, 5, 'revenue');
  const topTripsData = await getTopPerformingTrips(adminId, 5, 'bookings');
  const recentActivityData = await getRecentActivity(adminId, 10);
  const pendingActions = await getPendingActions(adminId);

  return {
    summary,
    revenueChart: revenueAnalytics.timeline,
    bookingsChart: bookingAnalytics.timeline,
    topDestinations: destinationAnalytics.destinations.slice(0, 5),
    topGuides: topGuidesData.guides,
    topTrips: topTripsData.trips,
    recentActivity: recentActivityData.activities,
    pendingActions,
    lastUpdated: new Date(),
  };
}

/**
 * Get dashboard summary cards with key metrics
 * @param adminId - Admin ID
 * @returns Dashboard summary with 8 summary cards
 */
export async function getDashboardSummary(adminId: string): Promise<DashboardSummary> {
  verifyAdmin(adminId);

  const tourists = getMockTourists();
  const guides = getMockGuides();
  const trips = getMockTrips();
  const bookings = getMockBookings();
  const reviews = getMockReviews();
  const withdrawals = getMockWithdrawalRequests();

  const { start: currentStart, end: currentEnd } = getDateRangeForPeriod('month');
  const { start: prevStart, end: prevEnd } = getPreviousPeriodRange('month');

  // Calculate current period revenue - include both COMPLETED and CONFIRMED bookings
  const currentRevenue = bookings
    .filter((b) => (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED) &&
                   isDateInRange(b.createdAt, currentStart, currentEnd))
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const prevRevenue = bookings
    .filter((b) => (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED) &&
                   isDateInRange(b.createdAt, prevStart, prevEnd))
    .reduce((sum, b) => sum + b.totalPrice, 0);

  // Calculate current period bookings
  const currentBookings = bookings.filter((b) => isDateInRange(b.createdAt, currentStart, currentEnd)).length;
  const prevBookings = bookings.filter((b) => isDateInRange(b.createdAt, prevStart, prevEnd)).length;

  // Calculate current period users
  const currentUsers = tourists.filter((t) => isDateInRange(t.createdAt, currentStart, currentEnd)).length;
  const prevUsers = tourists.filter((t) => isDateInRange(t.createdAt, prevStart, prevEnd)).length;
  const totalUsers = tourists.length;

  // Calculate current period guides
  const currentGuides = guides.filter((g) => isDateInRange(g.createdAt, currentStart, currentEnd)).length;
  const prevGuides = guides.filter((g) => isDateInRange(g.createdAt, prevStart, prevEnd)).length;
  const totalGuides = guides.length;

  // Active trips
  const activeTrips = trips.filter((t) => t.status === 'PUBLISHED').length;

  // Pending approvals (guides pending verification)
  const pendingApprovals = guides.filter((g) => g.verificationStatus === VerificationStatus.PENDING).length;

  // Pending withdrawals
  const pendingWithdrawals = withdrawals.filter((w) => w.status === WithdrawalStatus.PENDING).length;

  // Average rating
  const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;

  const createSummaryCard = (
    title: string,
    value: number,
    prevValue: number,
    isCurrency: boolean = false,
    decimals: number = 0
  ): SummaryCard => {
    const change = value - prevValue;
    const changePercentage = calculatePercentageChange(value, prevValue);
    const trend = calculateTrend(value, prevValue);
    const formattedValue = isCurrency
      ? formatCurrency(value, Currency.SAR)
      : value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

    return {
      title,
      value,
      formattedValue,
      change,
      changePercentage,
      trend,
      period: 'month',
    };
  };

  return {
    totalRevenue: createSummaryCard('Total Revenue', currentRevenue, prevRevenue, true),
    totalBookings: createSummaryCard('Total Bookings', currentBookings, prevBookings),
    totalUsers: createSummaryCard('Total Users', totalUsers, totalUsers - currentUsers + prevUsers),
    totalGuides: createSummaryCard('Total Guides', totalGuides, totalGuides - currentGuides + prevGuides),
    activeTrips: createSummaryCard('Active Trips', activeTrips, activeTrips),
    pendingApprovals: createSummaryCard('Pending Approvals', pendingApprovals, 0),
    pendingWithdrawals: createSummaryCard('Pending Withdrawals', pendingWithdrawals, 0),
    averageRating: createSummaryCard('Avg Rating', averageRating, averageRating, false, 1),
  };
}

/**
 * Get revenue analytics for a period
 * @param adminId - Admin ID
 * @param period - Analytics period
 * @param startDate - Custom start date (for custom period)
 * @param endDate - Custom end date (for custom period)
 * @returns Revenue analytics data
 */
export async function getRevenueAnalytics(
  adminId: string,
  period: AnalyticsPeriod,
  startDate?: Date,
  endDate?: Date
): Promise<RevenueAnalytics> {
  verifyAdmin(adminId);

  const bookings = getMockBookings();
  const { start, end } = period === 'custom' && startDate && endDate
    ? { start: startDate, end: endDate }
    : getDateRangeForPeriod(period);
  const { start: prevStart, end: prevEnd } = getPreviousPeriodRange(period);

  // Current period revenue from completed bookings
  const currentBookings = bookings.filter(
    (b) => (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED) &&
           isDateInRange(b.createdAt, start, end)
  );
  const totalRevenue = currentBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  // Previous period revenue
  const prevBookings = bookings.filter(
    (b) => (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED) &&
           isDateInRange(b.createdAt, prevStart, prevEnd)
  );
  const prevRevenue = prevBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  // Platform earnings (15%)
  const platformEarnings = totalRevenue * (PLATFORM_FEE_PERCENTAGE / 100);
  const guideEarnings = totalRevenue - platformEarnings;

  // Generate timeline data
  const days = period === 'today' ? 1 : period === 'week' ? 7 : 30;
  const timeline = generateTimelineData(days, (date) => {
    return bookings
      .filter(
        (b) => (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED) &&
               isSameDay(b.createdAt, date)
      )
      .reduce((sum, b) => sum + b.totalPrice, 0);
  });

  const change = totalRevenue - prevRevenue;
  const changePercentage = calculatePercentageChange(totalRevenue, prevRevenue);
  const trend = calculateTrend(totalRevenue, prevRevenue);

  return {
    totalRevenue,
    platformEarnings,
    guideEarnings,
    currency: Currency.SAR,
    period,
    startDate: start,
    endDate: end,
    timeline,
    comparisonWithPrevious: {
      change,
      changePercentage,
      trend,
    },
  };
}

/**
 * Get revenue breakdown by trip category
 * @param adminId - Admin ID
 * @param period - Analytics period
 * @returns Revenue by category data
 */
export async function getRevenueByCategory(
  adminId: string,
  period: AnalyticsPeriod
): Promise<RevenueByCategoryData> {
  verifyAdmin(adminId);

  const bookings = getMockBookings();
  const trips = getMockTrips();
  const { start, end } = getDateRangeForPeriod(period);

  // Filter bookings in period
  const periodBookings = bookings.filter(
    (b) => (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED) &&
           isDateInRange(b.createdAt, start, end)
  );

  // Group by category
  const categoryMap = new Map<string, { revenue: number; bookings: number }>();
  let totalRevenue = 0;

  for (const booking of periodBookings) {
    const trip = trips.find((t) => t.id === booking.tripId);
    if (trip && trip.categories) {
      for (const category of trip.categories) {
        const existing = categoryMap.get(category) || { revenue: 0, bookings: 0 };
        existing.revenue += booking.totalPrice / trip.categories.length;
        existing.bookings += 1 / trip.categories.length;
        categoryMap.set(category, existing);
        totalRevenue += booking.totalPrice / trip.categories.length;
      }
    }
  }

  // Convert to array and calculate percentages
  const categories = Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category,
      revenue: Math.round(data.revenue * 100) / 100,
      bookings: Math.round(data.bookings),
      percentage: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const topCategory = categories.length > 0 ? categories[0].category : 'N/A';

  return {
    period,
    categories,
    topCategory,
  };
}

/**
 * Get revenue breakdown by destination
 * @param adminId - Admin ID
 * @param period - Analytics period
 * @returns Revenue by destination data
 */
export async function getRevenueByDestination(
  adminId: string,
  period: AnalyticsPeriod
): Promise<RevenueByDestinationData> {
  verifyAdmin(adminId);

  const bookings = getMockBookings();
  const trips = getMockTrips();
  const { start, end } = getDateRangeForPeriod(period);

  // Filter bookings in period
  const periodBookings = bookings.filter(
    (b) => (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED) &&
           isDateInRange(b.createdAt, start, end)
  );

  // Group by destination
  const destinationMap = new Map<string, { revenue: number; bookings: number }>();
  let totalRevenue = 0;

  for (const booking of periodBookings) {
    const trip = trips.find((t) => t.id === booking.tripId);
    if (trip) {
      const existing = destinationMap.get(trip.destination) || { revenue: 0, bookings: 0 };
      existing.revenue += booking.totalPrice;
      existing.bookings += 1;
      destinationMap.set(trip.destination, existing);
      totalRevenue += booking.totalPrice;
    }
  }

  // Convert to array and calculate percentages
  const destinations = Array.from(destinationMap.entries())
    .map(([destination, data]) => ({
      destination,
      revenue: data.revenue,
      bookings: data.bookings,
      percentage: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const topDestination = destinations.length > 0 ? destinations[0].destination : 'N/A';

  return {
    period,
    destinations,
    topDestination,
  };
}

/**
 * Get booking analytics
 * @param adminId - Admin ID
 * @param period - Analytics period
 * @returns Booking analytics data
 */
export async function getBookingAnalytics(
  adminId: string,
  period: AnalyticsPeriod
): Promise<BookingAnalytics> {
  verifyAdmin(adminId);

  const bookings = getMockBookings();
  const { start, end } = getDateRangeForPeriod(period);

  // Filter bookings in period
  const periodBookings = bookings.filter((b) => isDateInRange(b.createdAt, start, end));

  const totalBookings = periodBookings.length;
  const confirmedBookings = periodBookings.filter((b) => b.status === BookingStatus.CONFIRMED).length;
  const pendingBookings = periodBookings.filter((b) => b.status === BookingStatus.PENDING).length;
  const cancelledBookings = periodBookings.filter((b) => b.status === BookingStatus.CANCELLED).length;
  const completedBookings = periodBookings.filter((b) => b.status === BookingStatus.COMPLETED).length;

  // Calculate rates
  const conversionRate = totalBookings > 0 ? ((confirmedBookings + completedBookings) / totalBookings) * 100 : 0;
  const cancellationRate = totalBookings > 0 ? (cancelledBookings / totalBookings) * 100 : 0;

  // Generate timeline data
  const days = period === 'today' ? 1 : period === 'week' ? 7 : 30;
  const timeline = generateTimelineData(days, (date) => {
    return bookings.filter((b) => isSameDay(b.createdAt, date)).length;
  });

  // Status breakdown
  const statusBreakdown: StatusCount[] = [
    { status: 'Confirmed', count: confirmedBookings, percentage: totalBookings > 0 ? (confirmedBookings / totalBookings) * 100 : 0 },
    { status: 'Pending', count: pendingBookings, percentage: totalBookings > 0 ? (pendingBookings / totalBookings) * 100 : 0 },
    { status: 'Completed', count: completedBookings, percentage: totalBookings > 0 ? (completedBookings / totalBookings) * 100 : 0 },
    { status: 'Cancelled', count: cancelledBookings, percentage: totalBookings > 0 ? (cancelledBookings / totalBookings) * 100 : 0 },
  ];

  // Guest vs registered
  const guestBookings = periodBookings.filter((b) => b.guestInfo && !b.touristId).length;
  const registeredBookings = periodBookings.filter((b) => b.touristId).length;

  return {
    totalBookings,
    confirmedBookings,
    pendingBookings,
    cancelledBookings,
    completedBookings,
    conversionRate,
    cancellationRate,
    period,
    timeline,
    statusBreakdown,
    guestVsRegistered: {
      guest: guestBookings,
      registered: registeredBookings,
      guestPercentage: totalBookings > 0 ? (guestBookings / totalBookings) * 100 : 0,
    },
  };
}

/**
 * Get booking funnel data
 * @param adminId - Admin ID
 * @param period - Analytics period
 * @returns Booking funnel data
 */
export async function getBookingFunnel(
  adminId: string,
  period: AnalyticsPeriod
): Promise<BookingFunnelData> {
  verifyAdmin(adminId);

  const bookings = getMockBookings();
  const { start, end } = getDateRangeForPeriod(period);

  const periodBookings = bookings.filter((b) => isDateInRange(b.createdAt, start, end));
  const totalBookings = periodBookings.length;

  // Define funnel stages
  const initiated = totalBookings;
  const pending = periodBookings.filter((b) => 
    b.status === BookingStatus.PENDING || 
    b.status === BookingStatus.CONFIRMED || 
    b.status === BookingStatus.COMPLETED
  ).length;
  const confirmed = periodBookings.filter((b) => 
    b.status === BookingStatus.CONFIRMED || 
    b.status === BookingStatus.COMPLETED
  ).length;
  const completed = periodBookings.filter((b) => b.status === BookingStatus.COMPLETED).length;

  const stages = [
    {
      stage: 'Initiated',
      count: initiated,
      conversionRate: 100,
      dropOffRate: 0,
    },
    {
      stage: 'Pending Payment',
      count: pending,
      conversionRate: initiated > 0 ? (pending / initiated) * 100 : 0,
      dropOffRate: initiated > 0 ? ((initiated - pending) / initiated) * 100 : 0,
    },
    {
      stage: 'Confirmed',
      count: confirmed,
      conversionRate: pending > 0 ? (confirmed / pending) * 100 : 0,
      dropOffRate: pending > 0 ? ((pending - confirmed) / pending) * 100 : 0,
    },
    {
      stage: 'Completed',
      count: completed,
      conversionRate: confirmed > 0 ? (completed / confirmed) * 100 : 0,
      dropOffRate: confirmed > 0 ? ((confirmed - completed) / confirmed) * 100 : 0,
    },
  ];

  return {
    period,
    stages,
    overallConversionRate: initiated > 0 ? (completed / initiated) * 100 : 0,
  };
}

/**
 * Get user growth analytics
 * @param adminId - Admin ID
 * @param period - Analytics period
 * @returns User growth analytics data
 */
export async function getUserGrowthAnalytics(
  adminId: string,
  period: AnalyticsPeriod
): Promise<UserGrowthAnalytics> {
  verifyAdmin(adminId);

  const tourists = getMockTourists();
  const guides = getMockGuides();
  const { start, end } = getDateRangeForPeriod(period);
  const { start: prevStart, end: prevEnd } = getPreviousPeriodRange(period);

  const totalTourists = tourists.length;
  const totalGuides = guides.length;

  // New users in current period
  const newTouristsThisPeriod = tourists.filter((t) => isDateInRange(t.createdAt, start, end)).length;
  const newGuidesThisPeriod = guides.filter((g) => isDateInRange(g.createdAt, start, end)).length;

  // New users in previous period
  const prevTourists = tourists.filter((t) => isDateInRange(t.createdAt, prevStart, prevEnd)).length;
  const prevGuides = guides.filter((g) => isDateInRange(g.createdAt, prevStart, prevEnd)).length;

  // Generate timeline data
  const days = period === 'today' ? 1 : period === 'week' ? 7 : 30;
  const touristGrowthTimeline = generateTimelineData(days, (date) => {
    return tourists.filter((t) => isSameDay(t.createdAt, date)).length;
  });
  const guideGrowthTimeline = generateTimelineData(days, (date) => {
    return guides.filter((g) => isSameDay(g.createdAt, date)).length;
  });

  return {
    totalTourists,
    totalGuides,
    newTouristsThisPeriod,
    newGuidesThisPeriod,
    period,
    touristGrowthTimeline,
    guideGrowthTimeline,
    growthRate: {
      tourists: calculatePercentageChange(newTouristsThisPeriod, prevTourists),
      guides: calculatePercentageChange(newGuidesThisPeriod, prevGuides),
    },
  };
}

/**
 * Get user activity metrics
 * @param adminId - Admin ID
 * @returns User activity metrics
 */
export async function getUserActivityMetrics(adminId: string): Promise<UserActivityMetrics> {
  verifyAdmin(adminId);

  const tourists = getMockTourists();
  const guides = getMockGuides();
  const bookings = getMockBookings();

  const now = new Date();
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Simulate activity based on bookings and account updates
  const dailyActiveUsers = new Set([
    ...bookings.filter((b) => b.createdAt >= dayAgo).map((b) => b.touristId || 'guest'),
    ...tourists.filter((t) => t.updatedAt >= dayAgo).map((t) => t.id),
  ]).size;

  const weeklyActiveUsers = new Set([
    ...bookings.filter((b) => b.createdAt >= weekAgo).map((b) => b.touristId || 'guest'),
    ...tourists.filter((t) => t.updatedAt >= weekAgo).map((t) => t.id),
  ]).size;

  const monthlyActiveUsers = new Set([
    ...bookings.filter((b) => b.createdAt >= monthAgo).map((b) => b.touristId || 'guest'),
    ...tourists.filter((t) => t.updatedAt >= monthAgo).map((t) => t.id),
  ]).size;

  const totalUsers = tourists.length + guides.length;
  const newUsersThisMonth = tourists.filter((t) => t.createdAt >= monthAgo).length +
                            guides.filter((g) => g.createdAt >= monthAgo).length;
  const returningUsers = monthlyActiveUsers - newUsersThisMonth;

  return {
    dailyActiveUsers,
    weeklyActiveUsers,
    monthlyActiveUsers,
    averageSessionDuration: 15.5, // Simulated value in minutes
    engagementRate: totalUsers > 0 ? (monthlyActiveUsers / totalUsers) * 100 : 0,
    returningUsers: Math.max(0, returningUsers),
    newUsers: newUsersThisMonth,
  };
}

/**
 * Get top performing guides
 * @param adminId - Admin ID
 * @param limit - Maximum number of guides to return
 * @param sortBy - Sort criteria
 * @returns Top guides data
 */
export async function getTopPerformingGuides(
  adminId: string,
  limit: number = 10,
  sortBy: 'revenue' | 'bookings' | 'rating' = 'revenue'
): Promise<TopGuidesData> {
  verifyAdmin(adminId);

  const guides = getMockGuides();
  const bookings = getMockBookings();

  // Calculate stats for each guide
  const guideStats: TopGuideItem[] = guides.map((guide) => {
    const guideBookings = bookings.filter(
      (b) => b.guideId === guide.id &&
             (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED)
    );
    const totalRevenue = guideBookings.reduce((sum, b) => sum + b.totalPrice, 0);
    const totalBookings = guideBookings.length;

    return {
      guideId: guide.id,
      name: `${guide.firstName} ${guide.lastName}`,
      profileImage: guide.profileImage,
      rating: guide.rating || 0,
      totalBookings,
      totalRevenue,
      completedTours: guide.completedTours || 0,
    };
  });

  // Sort based on criteria
  switch (sortBy) {
    case 'revenue':
      guideStats.sort((a, b) => b.totalRevenue - a.totalRevenue);
      break;
    case 'bookings':
      guideStats.sort((a, b) => b.totalBookings - a.totalBookings);
      break;
    case 'rating':
      guideStats.sort((a, b) => b.rating - a.rating);
      break;
  }

  return {
    guides: guideStats.slice(0, limit),
    sortedBy: sortBy,
    period: 'month',
  };
}

/**
 * Get guide performance distribution
 * @param adminId - Admin ID
 * @returns Guide performance distribution data
 */
export async function getGuidePerformanceDistribution(
  adminId: string
): Promise<GuidePerformanceDistribution> {
  verifyAdmin(adminId);

  const guides = getMockGuides();
  const bookings = getMockBookings();

  // Rating distribution
  const ratingRanges = [
    { range: '4.5 - 5.0', min: 4.5, max: 5.0 },
    { range: '4.0 - 4.4', min: 4.0, max: 4.4 },
    { range: '3.5 - 3.9', min: 3.5, max: 3.9 },
    { range: '3.0 - 3.4', min: 3.0, max: 3.4 },
    { range: 'Below 3.0', min: 0, max: 2.9 },
  ];

  const ratingDistribution = ratingRanges.map(({ range, min, max }) => {
    const count = guides.filter((g) => (g.rating || 0) >= min && (g.rating || 0) <= max).length;
    return {
      range,
      count,
      percentage: guides.length > 0 ? (count / guides.length) * 100 : 0,
    };
  });

  // Revenue distribution - guides get (100 - platform fee)%
  const guideRevenuePercentage = (100 - PLATFORM_FEE_PERCENTAGE) / 100;
  const guideRevenues = guides.map((guide) => {
    const guideBookings = bookings.filter(
      (b) => b.guideId === guide.id &&
             (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED)
    );
    return guideBookings.reduce((sum, b) => sum + b.totalPrice * guideRevenuePercentage, 0);
  });

  const revenueRanges = [
    { range: 'SAR 50,000+', min: 50000, max: Infinity },
    { range: 'SAR 20,000 - 49,999', min: 20000, max: 49999 },
    { range: 'SAR 10,000 - 19,999', min: 10000, max: 19999 },
    { range: 'SAR 5,000 - 9,999', min: 5000, max: 9999 },
    { range: 'Below SAR 5,000', min: 0, max: 4999 },
  ];

  const revenueDistribution = revenueRanges.map(({ range, min, max }) => {
    const count = guideRevenues.filter((r) => r >= min && r <= max).length;
    return {
      range,
      count,
      percentage: guides.length > 0 ? (count / guides.length) * 100 : 0,
    };
  });

  const totalRating = guides.reduce((sum, g) => sum + (g.rating || 0), 0);
  const averageRating = guides.length > 0 ? totalRating / guides.length : 0;
  const totalRevenue = guideRevenues.reduce((sum, r) => sum + r, 0);
  const averageRevenue = guides.length > 0 ? totalRevenue / guides.length : 0;

  return {
    ratingDistribution,
    revenueDistribution,
    averageRating,
    averageRevenue,
  };
}

/**
 * Get top performing trips
 * @param adminId - Admin ID
 * @param limit - Maximum number of trips to return
 * @param sortBy - Sort criteria
 * @returns Top trips data
 */
export async function getTopPerformingTrips(
  adminId: string,
  limit: number = 10,
  sortBy: 'revenue' | 'bookings' | 'rating' = 'revenue'
): Promise<TopTripsData> {
  verifyAdmin(adminId);

  const trips = getMockTrips();
  const guides = getMockGuides();
  const bookings = getMockBookings();

  // Calculate stats for each trip
  const tripStats: TopTripItem[] = trips.map((trip) => {
    const guide = guides.find((g) => g.id === trip.guideId);
    const tripBookings = bookings.filter(
      (b) => b.tripId === trip.id &&
             (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED)
    );
    const totalRevenue = tripBookings.reduce((sum, b) => sum + b.totalPrice, 0);
    const totalBookings = tripBookings.length;

    return {
      tripId: trip.id,
      title: trip.title,
      destination: trip.destination,
      guideId: trip.guideId,
      guideName: guide ? `${guide.firstName} ${guide.lastName}` : 'Unknown',
      rating: trip.rating || 0,
      totalBookings,
      totalRevenue,
      reviewCount: trip.reviewCount || 0,
    };
  });

  // Sort based on criteria
  switch (sortBy) {
    case 'revenue':
      tripStats.sort((a, b) => b.totalRevenue - a.totalRevenue);
      break;
    case 'bookings':
      tripStats.sort((a, b) => b.totalBookings - a.totalBookings);
      break;
    case 'rating':
      tripStats.sort((a, b) => b.rating - a.rating);
      break;
  }

  return {
    trips: tripStats.slice(0, limit),
    sortedBy: sortBy,
    period: 'month',
  };
}

/**
 * Get trips analytics by destination
 * @param adminId - Admin ID
 * @returns Destination analytics data
 */
export async function getTripsByDestinationAnalytics(
  adminId: string
): Promise<DestinationAnalyticsData> {
  verifyAdmin(adminId);

  const trips = getMockTrips();
  const bookings = getMockBookings();

  // Group by destination
  // Use an extended type to track rating sum for proper average calculation
  const destinationMap = new Map<string, DestinationStat & { ratingSum: number }>();

  for (const trip of trips) {
    const tripBookings = bookings.filter(
      (b) => b.tripId === trip.id &&
             (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED)
    );
    const totalRevenue = tripBookings.reduce((sum, b) => sum + b.totalPrice, 0);

    const existing = destinationMap.get(trip.destination) || {
      destination: trip.destination,
      tripCount: 0,
      bookingCount: 0,
      totalRevenue: 0,
      averageRating: 0,
      ratingSum: 0,
    };

    existing.tripCount += 1;
    existing.bookingCount += tripBookings.length;
    existing.totalRevenue += totalRevenue;
    existing.ratingSum += (trip.rating || 0);
    existing.averageRating = existing.ratingSum / existing.tripCount;

    destinationMap.set(trip.destination, existing);
  }

  // Convert to DestinationStat array without the internal ratingSum field
  const destinations = Array.from(destinationMap.values())
    .map(({ ratingSum, ...dest }) => dest)
    .sort((a, b) => b.bookingCount - a.bookingCount);

  // Find top performers
  const mostPopular = destinations.length > 0 
    ? destinations.reduce((prev, curr) => curr.bookingCount > prev.bookingCount ? curr : prev).destination 
    : 'N/A';
  const highestRevenue = destinations.length > 0 
    ? destinations.reduce((prev, curr) => curr.totalRevenue > prev.totalRevenue ? curr : prev).destination 
    : 'N/A';
  const highestRated = destinations.length > 0 
    ? destinations.reduce((prev, curr) => curr.averageRating > prev.averageRating ? curr : prev).destination 
    : 'N/A';

  return {
    destinations,
    mostPopular,
    highestRevenue,
    highestRated,
  };
}

/**
 * Get trips analytics by category
 * @param adminId - Admin ID
 * @returns Category analytics data
 */
export async function getTripsByCategoryAnalytics(
  adminId: string
): Promise<CategoryAnalyticsData> {
  verifyAdmin(adminId);

  const trips = getMockTrips();
  const bookings = getMockBookings();

  // Group by category
  const categoryMap = new Map<string, {
    tripCount: number;
    bookingCount: number;
    totalRevenue: number;
    totalRating: number;
    ratingCount: number;
  }>();

  for (const trip of trips) {
    const tripBookings = bookings.filter(
      (b) => b.tripId === trip.id &&
             (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED)
    );
    const totalRevenue = tripBookings.reduce((sum, b) => sum + b.totalPrice, 0);

    if (trip.categories) {
      for (const category of trip.categories) {
        const existing = categoryMap.get(category) || {
          tripCount: 0,
          bookingCount: 0,
          totalRevenue: 0,
          totalRating: 0,
          ratingCount: 0,
        };

        existing.tripCount += 1;
        existing.bookingCount += tripBookings.length;
        existing.totalRevenue += totalRevenue;
        if (trip.rating) {
          existing.totalRating += trip.rating;
          existing.ratingCount += 1;
        }

        categoryMap.set(category, existing);
      }
    }
  }

  const totalBookings = bookings.filter(
    (b) => b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED
  ).length;

  const categories = Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category,
      tripCount: data.tripCount,
      bookingCount: data.bookingCount,
      totalRevenue: data.totalRevenue,
      averageRating: data.ratingCount > 0 ? data.totalRating / data.ratingCount : 0,
      percentage: totalBookings > 0 ? (data.bookingCount / totalBookings) * 100 : 0,
    }))
    .sort((a, b) => b.bookingCount - a.bookingCount);

  const mostPopular = categories.length > 0 ? categories[0].category : 'N/A';

  return {
    categories,
    mostPopular,
  };
}

/**
 * Get platform earnings (15% fee)
 * @param adminId - Admin ID
 * @param period - Analytics period
 * @returns Platform earnings data
 */
export async function getPlatformEarnings(
  adminId: string,
  period: AnalyticsPeriod
): Promise<PlatformEarningsData> {
  verifyAdmin(adminId);

  const bookings = getMockBookings();
  const { start, end } = getDateRangeForPeriod(period);

  // Filter bookings in period
  const periodBookings = bookings.filter(
    (b) => (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED) &&
           isDateInRange(b.createdAt, start, end)
  );

  const grossRevenue = periodBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const totalEarnings = grossRevenue * (PLATFORM_FEE_PERCENTAGE / 100);
  const guidePayouts = grossRevenue - totalEarnings;

  // Generate timeline data
  const days = period === 'today' ? 1 : period === 'week' ? 7 : 30;
  const timeline = generateTimelineData(days, (date) => {
    const dayBookings = bookings.filter(
      (b) => (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED) &&
             isSameDay(b.createdAt, date)
    );
    const dayRevenue = dayBookings.reduce((sum, b) => sum + b.totalPrice, 0);
    return dayRevenue * (PLATFORM_FEE_PERCENTAGE / 100);
  });

  // Project monthly earnings based on daily average
  const dailyAverage = totalEarnings / (days || 1);
  const projectedMonthlyEarnings = dailyAverage * 30;

  return {
    totalEarnings,
    platformFeePercentage: PLATFORM_FEE_PERCENTAGE,
    grossRevenue,
    guidePayouts,
    currency: Currency.SAR,
    period,
    timeline,
    projectedMonthlyEarnings,
  };
}

/**
 * Get withdrawal analytics
 * @param adminId - Admin ID
 * @param period - Analytics period
 * @returns Withdrawal analytics data
 */
export async function getWithdrawalAnalytics(
  adminId: string,
  period: AnalyticsPeriod
): Promise<WithdrawalAnalyticsData> {
  verifyAdmin(adminId);

  const withdrawals = getMockWithdrawalRequests();
  const { start, end } = getDateRangeForPeriod(period);

  // Filter withdrawals in period
  const periodWithdrawals = withdrawals.filter((w) => isDateInRange(w.requestedAt, start, end));

  const totalWithdrawals = periodWithdrawals.length;
  const totalAmount = periodWithdrawals.reduce((sum, w) => sum + w.amount, 0);

  const pending = periodWithdrawals.filter((w) => w.status === WithdrawalStatus.PENDING);
  const processing = periodWithdrawals.filter((w) => w.status === WithdrawalStatus.PROCESSING);
  const completed = periodWithdrawals.filter((w) => w.status === WithdrawalStatus.COMPLETED);
  const rejected = periodWithdrawals.filter((w) => w.status === WithdrawalStatus.REJECTED);

  // Generate timeline data
  const days = period === 'today' ? 1 : period === 'week' ? 7 : 30;
  const timeline = generateTimelineData(days, (date) => {
    return withdrawals.filter((w) => isSameDay(w.requestedAt, date)).length;
  });

  // Calculate average processing time (in hours)
  const completedWithTime = completed.filter((w) => w.processedAt);
  const totalProcessingTime = completedWithTime.reduce((sum, w) => {
    const time = w.processedAt!.getTime() - w.requestedAt.getTime();
    return sum + time;
  }, 0);
  const averageProcessingTime = completedWithTime.length > 0
    ? totalProcessingTime / completedWithTime.length / (1000 * 60 * 60)
    : 0;

  return {
    totalWithdrawals,
    totalAmount,
    pendingCount: pending.length,
    pendingAmount: pending.reduce((sum, w) => sum + w.amount, 0),
    processingCount: processing.length,
    processingAmount: processing.reduce((sum, w) => sum + w.amount, 0),
    completedCount: completed.length,
    completedAmount: completed.reduce((sum, w) => sum + w.amount, 0),
    rejectedCount: rejected.length,
    currency: Currency.SAR,
    period,
    averageProcessingTime,
    timeline,
  };
}

/**
 * Get refund analytics
 * @param adminId - Admin ID
 * @param period - Analytics period
 * @returns Refund analytics data
 */
export async function getRefundAnalytics(
  adminId: string,
  period: AnalyticsPeriod
): Promise<RefundAnalyticsData> {
  verifyAdmin(adminId);

  const payments = getMockPayments();
  const bookings = getMockBookings();
  const { start, end } = getDateRangeForPeriod(period);

  // Get refunded payments in period
  const refundedPayments = payments.filter(
    (p) => p.status === PaymentStatus.REFUNDED && p.refundedAt && isDateInRange(p.refundedAt, start, end)
  );

  const totalRefunds = refundedPayments.length;
  const totalAmount = refundedPayments.reduce((sum, p) => sum + p.amount, 0);

  // Calculate refund rate
  const totalPayments = payments.filter((p) => p.paidAt && isDateInRange(p.paidAt, start, end)).length;
  const refundRate = totalPayments > 0 ? (totalRefunds / totalPayments) * 100 : 0;

  const averageRefundAmount = totalRefunds > 0 ? totalAmount / totalRefunds : 0;

  // Generate timeline data
  const days = period === 'today' ? 1 : period === 'week' ? 7 : 30;
  const timeline = generateTimelineData(days, (date) => {
    return payments.filter(
      (p) => p.status === PaymentStatus.REFUNDED && p.refundedAt && isSameDay(p.refundedAt, date)
    ).length;
  });

  // Get reason breakdown from cancelled bookings
  const cancelledBookings = bookings.filter(
    (b) => b.status === BookingStatus.CANCELLED && isDateInRange(b.updatedAt, start, end)
  );

  const reasonCounts = new Map<string, number>();
  for (const booking of cancelledBookings) {
    const reason = booking.cancellationReason || 'Not specified';
    reasonCounts.set(reason, (reasonCounts.get(reason) || 0) + 1);
  }

  const reasonBreakdown = Array.from(reasonCounts.entries())
    .map(([reason, count]) => ({
      reason,
      count,
      percentage: cancelledBookings.length > 0 ? (count / cancelledBookings.length) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    totalRefunds,
    totalAmount,
    refundRate,
    averageRefundAmount,
    currency: Currency.SAR,
    period,
    timeline,
    reasonBreakdown,
  };
}

/**
 * Get recent platform activity
 * @param adminId - Admin ID
 * @param limit - Maximum number of activities to return
 * @returns Recent activity data
 */
export async function getRecentActivity(
  adminId: string,
  limit: number = 20
): Promise<RecentActivityData> {
  verifyAdmin(adminId);

  const bookings = getMockBookings();
  const guides = getMockGuides();
  const tourists = getMockTourists();
  const reviews = getMockReviews();
  const withdrawals = getMockWithdrawalRequests();

  const activities: ActivityItem[] = [];

  // Add booking activities
  for (const booking of bookings.slice(-10)) {
    const tourist = tourists.find((t) => t.id === booking.touristId);
    activities.push({
      id: `booking-${booking.id}`,
      type: 'booking',
      action: `Booking ${booking.status.toLowerCase()}`,
      description: `Booking ${booking.bookingReference} was ${booking.status.toLowerCase()}`,
      actorId: booking.touristId,
      actorName: tourist ? `${tourist.firstName} ${tourist.lastName}` : booking.guestInfo?.firstName || 'Guest',
      targetId: booking.tripId,
      timestamp: booking.updatedAt,
      metadata: { status: booking.status, amount: booking.totalPrice },
    });
  }

  // Add guide registration activities
  for (const guide of guides.slice(-5)) {
    if (guide.verificationStatus === VerificationStatus.PENDING) {
      activities.push({
        id: `guide-${guide.id}`,
        type: 'guide_application',
        action: 'New guide application',
        description: `${guide.firstName} ${guide.lastName} applied as a guide`,
        actorId: guide.id,
        actorName: `${guide.firstName} ${guide.lastName}`,
        timestamp: guide.createdAt,
      });
    }
  }

  // Add withdrawal activities
  for (const withdrawal of withdrawals.slice(-5)) {
    const guide = guides.find((g) => g.id === withdrawal.guideId);
    activities.push({
      id: `withdrawal-${withdrawal.id}`,
      type: 'withdrawal',
      action: `Withdrawal ${withdrawal.status.toLowerCase()}`,
      description: `Withdrawal request of SAR ${withdrawal.amount.toLocaleString()} is ${withdrawal.status.toLowerCase()}`,
      actorId: withdrawal.guideId,
      actorName: guide ? `${guide.firstName} ${guide.lastName}` : 'Unknown Guide',
      timestamp: withdrawal.requestedAt,
      metadata: { status: withdrawal.status, amount: withdrawal.amount },
    });
  }

  // Add review activities
  for (const review of reviews.slice(-5)) {
    const tourist = tourists.find((t) => t.id === review.touristId);
    activities.push({
      id: `review-${review.id}`,
      type: 'review',
      action: 'New review posted',
      description: `${review.rating}-star review: "${review.title}"`,
      actorId: review.touristId,
      actorName: tourist ? `${tourist.firstName} ${tourist.lastName}` : 'Unknown Tourist',
      targetId: review.tripId,
      timestamp: review.createdAt,
      metadata: { rating: review.rating },
    });
  }

  // Sort by timestamp descending and limit
  activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  return {
    activities: activities.slice(0, limit),
    totalCount: activities.length,
    lastUpdated: new Date(),
  };
}

/**
 * Get pending admin actions
 * @param adminId - Admin ID
 * @returns Pending actions data
 */
export async function getPendingActions(adminId: string): Promise<PendingActionsData> {
  verifyAdmin(adminId);

  const guides = getMockGuides();
  const withdrawals = getMockWithdrawalRequests();
  const reviews = getMockReviews();

  const pendingGuideApprovals = guides.filter(
    (g) => g.verificationStatus === VerificationStatus.PENDING
  ).length;

  const pendingWithdrawals = withdrawals.filter(
    (w) => w.status === WithdrawalStatus.PENDING
  ).length;

  const reportedReviews = reviews.filter((r) => r.isReported).length;

  return {
    pendingGuideApprovals,
    pendingWithdrawals,
    reportedReviews,
    pendingRefunds: 0, // Set to 0 as we don't have actual refund requests tracking
    totalPending: pendingGuideApprovals + pendingWithdrawals + reportedReviews,
  };
}

/**
 * Compare metrics between periods
 * @param adminId - Admin ID
 * @param metric - Metric to compare
 * @param currentPeriod - Current period
 * @param previousPeriod - Previous period to compare against
 * @returns Period comparison data
 */
export async function getPeriodComparison(
  adminId: string,
  metric: ComparisonMetric,
  currentPeriod: AnalyticsPeriod,
  previousPeriod: AnalyticsPeriod
): Promise<PeriodComparisonData> {
  verifyAdmin(adminId);

  const { start: currentStart, end: currentEnd } = getDateRangeForPeriod(currentPeriod);
  const { start: prevStart, end: prevEnd } = getDateRangeForPeriod(previousPeriod);

  let currentValue = 0;
  let previousValue = 0;

  const bookings = getMockBookings();
  const tourists = getMockTourists();
  const guides = getMockGuides();
  const trips = getMockTrips();
  const reviews = getMockReviews();

  switch (metric) {
    case 'revenue':
      currentValue = bookings
        .filter((b) => (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED) &&
                       isDateInRange(b.createdAt, currentStart, currentEnd))
        .reduce((sum, b) => sum + b.totalPrice, 0);
      previousValue = bookings
        .filter((b) => (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED) &&
                       isDateInRange(b.createdAt, prevStart, prevEnd))
        .reduce((sum, b) => sum + b.totalPrice, 0);
      break;

    case 'bookings':
      currentValue = bookings.filter((b) => isDateInRange(b.createdAt, currentStart, currentEnd)).length;
      previousValue = bookings.filter((b) => isDateInRange(b.createdAt, prevStart, prevEnd)).length;
      break;

    case 'users':
      currentValue = tourists.filter((t) => isDateInRange(t.createdAt, currentStart, currentEnd)).length;
      previousValue = tourists.filter((t) => isDateInRange(t.createdAt, prevStart, prevEnd)).length;
      break;

    case 'guides':
      currentValue = guides.filter((g) => isDateInRange(g.createdAt, currentStart, currentEnd)).length;
      previousValue = guides.filter((g) => isDateInRange(g.createdAt, prevStart, prevEnd)).length;
      break;

    case 'trips':
      currentValue = trips.filter((t) => isDateInRange(t.createdAt, currentStart, currentEnd)).length;
      previousValue = trips.filter((t) => isDateInRange(t.createdAt, prevStart, prevEnd)).length;
      break;

    case 'reviews':
      currentValue = reviews.filter((r) => isDateInRange(r.createdAt, currentStart, currentEnd)).length;
      previousValue = reviews.filter((r) => isDateInRange(r.createdAt, prevStart, prevEnd)).length;
      break;
  }

  const change = currentValue - previousValue;
  const changePercentage = calculatePercentageChange(currentValue, previousValue);
  const trend = calculateTrend(currentValue, previousValue);

  return {
    metric,
    currentPeriod: {
      period: currentPeriod,
      value: currentValue,
      startDate: currentStart,
      endDate: currentEnd,
    },
    previousPeriod: {
      period: previousPeriod,
      value: previousValue,
      startDate: prevStart,
      endDate: prevEnd,
    },
    change,
    changePercentage,
    trend,
  };
}
