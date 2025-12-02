/**
 * Admin Dashboard DTOs
 */

import { Currency } from '../../enums';

// ============== ENUMS ==============

export type AnalyticsPeriod = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'all' | 'custom';
export type ComparisonMetric = 'revenue' | 'bookings' | 'users' | 'guides' | 'trips' | 'reviews';
export type TrendDirection = 'up' | 'down' | 'stable';

// ============== SUMMARY CARDS ==============

export interface SummaryCard {
  title: string;
  value: number;
  formattedValue: string;
  previousValue: number;
  percentageChange: number;
  trend: TrendDirection;
  currency?: Currency;
  icon: string;
}

export interface DashboardSummary {
  totalRevenue: SummaryCard;
  totalBookings: SummaryCard;
  activeUsers: SummaryCard;
  activeGuides: SummaryCard;
  publishedTrips: SummaryCard;
  pendingApprovals: SummaryCard;
  pendingWithdrawals: SummaryCard;
  platformEarnings: SummaryCard;
}

// ============== MAIN DASHBOARD ==============

export interface ChartDataPoint {
  date: string;
  value: number;
  formattedValue: string;
}

export interface DashboardOverview {
  summary: DashboardSummary;
  revenueChart: ChartDataPoint[];
  bookingsChart: ChartDataPoint[];
  topDestinations: DestinationStat[];
  topGuides: TopGuideItem[];
  topTrips: TopTripItem[];
  recentActivity: ActivityItem[];
  pendingActions: PendingActionsData;
  lastUpdated: Date;
}

// ============== REVENUE ANALYTICS ==============

export interface RevenueAnalytics {
  totalRevenue: number;
  platformEarnings: number;
  guideEarnings: number;
  averageBookingValue: number;
  revenueTimeline: ChartDataPoint[];
  comparison: {
    previousRevenue: number;
    percentageChange: number;
    trend: TrendDirection;
  };
  currency: Currency;
  period: AnalyticsPeriod;
  dateRange: { start: Date; end: Date };
}

export interface CategoryRevenue {
  category: string;
  revenue: number;
  percentage: number;
  bookingCount: number;
}

export interface RevenueByCategoryData {
  categories: CategoryRevenue[];
  totalRevenue: number;
  currency: Currency;
}

export interface DestinationRevenue {
  destination: string;
  revenue: number;
  percentage: number;
  bookingCount: number;
}

export interface RevenueByDestinationData {
  destinations: DestinationRevenue[];
  totalRevenue: number;
  currency: Currency;
}

// ============== BOOKING ANALYTICS ==============

export interface StatusCount {
  status: string;
  count: number;
  percentage: number;
}

export interface BookingAnalytics {
  totalBookings: number;
  confirmedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  pendingBookings: number;
  conversionRate: number;
  cancellationRate: number;
  completionRate: number;
  averageLeadTime: number;
  bookingsTimeline: ChartDataPoint[];
  bookingsByStatus: StatusCount[];
  bookingsByType: {
    guest: number;
    registered: number;
    guestPercentage: number;
  };
  comparison: {
    previousBookings: number;
    percentageChange: number;
    trend: TrendDirection;
  };
  period: AnalyticsPeriod;
}

export interface BookingFunnelData {
  tripViews: number;
  bookingsInitiated: number;
  paymentsCompleted: number;
  tripsCompleted: number;
  conversionRates: {
    viewToBooking: number;
    bookingToPayment: number;
    paymentToCompletion: number;
    overallConversion: number;
  };
}

// ============== USER ANALYTICS ==============

export interface UserGrowthAnalytics {
  totalTourists: number;
  newTourists: number;
  totalGuides: number;
  newGuides: number;
  verifiedGuides: number;
  growthTimeline: { date: string; tourists: number; guides: number }[];
  comparison: {
    previousTourists: number;
    touristGrowthPercent: number;
    previousGuides: number;
    guideGrowthPercent: number;
  };
  period: AnalyticsPeriod;
}

export interface UserActivityMetrics {
  dailyActiveUsers: number;
  weeklyActiveUsers: number;
  monthlyActiveUsers: number;
  touristsWithBookings: number;
  guidesWithTrips: number;
  averageBookingsPerTourist: number;
  averageTripsPerGuide: number;
}

// ============== GUIDE ANALYTICS ==============

export interface TopGuideItem {
  id: string;
  name: string;
  profileImage?: string;
  totalRevenue: number;
  totalBookings: number;
  rating: number;
  completedTours: number;
  rank: number;
}

export interface TopGuidesData {
  guides: TopGuideItem[];
  sortedBy: 'revenue' | 'bookings' | 'rating';
  period: AnalyticsPeriod;
}

export interface GuidePerformanceDistribution {
  ratingDistribution: { range: string; count: number; percentage: number }[];
  revenueDistribution: { range: string; count: number; percentage: number }[];
  bookingDistribution: { range: string; count: number; percentage: number }[];
}

// ============== TRIP ANALYTICS ==============

export interface TopTripItem {
  id: string;
  title: string;
  destination: string;
  guideName: string;
  totalRevenue: number;
  totalBookings: number;
  rating: number;
  rank: number;
}

export interface TopTripsData {
  trips: TopTripItem[];
  sortedBy: 'revenue' | 'bookings' | 'rating';
  period: AnalyticsPeriod;
}

export interface DestinationStat {
  destination: string;
  tripCount: number;
  bookingCount: number;
  revenue: number;
  averageRating: number;
}

export interface DestinationAnalyticsData {
  destinations: DestinationStat[];
  mostPopular: string;
  highestRevenue: string;
}

export interface CategoryAnalyticsData {
  categories: {
    category: string;
    tripCount: number;
    bookingCount: number;
    revenue: number;
    averageRating: number;
  }[];
  mostPopular: string;
}

// ============== FINANCIAL ANALYTICS ==============

export interface PlatformEarningsData {
  totalEarnings: number;
  earningsTimeline: ChartDataPoint[];
  averageDailyEarnings: number;
  projectedMonthlyEarnings: number;
  comparison: {
    previousEarnings: number;
    percentageChange: number;
    trend: TrendDirection;
  };
  currency: Currency;
  period: AnalyticsPeriod;
}

export interface WithdrawalAnalyticsData {
  totalRequests: number;
  totalAmountRequested: number;
  totalAmountPaidOut: number;
  pendingAmount: number;
  averageWithdrawalAmount: number;
  averageProcessingTime: number;
  withdrawalTimeline: ChartDataPoint[];
  byStatus: StatusCount[];
  currency: Currency;
}

export interface RefundAnalyticsData {
  totalRefunds: number;
  totalAmountRefunded: number;
  refundRate: number;
  averageRefundAmount: number;
  refundTimeline: ChartDataPoint[];
  topReasons: { reason: string; count: number; percentage: number }[];
  currency: Currency;
}

// ============== ACTIVITY & PENDING ==============

export interface ActivityItem {
  id: string;
  type: 'booking' | 'payment' | 'review' | 'guide_registration' | 'withdrawal' | 'trip_created';
  title: string;
  description: string;
  entityId: string;
  entityType: string;
  actorName: string;
  timestamp: Date;
  amount?: number;
  currency?: Currency;
}

export interface RecentActivityData {
  activities: ActivityItem[];
  hasMore: boolean;
}

export interface PendingActionsData {
  pendingGuideApprovals: number;
  pendingWithdrawals: number;
  reportedReviews: number;
  guidesNearingAutoApproval: number;
  withdrawalsNearingAutoApproval: number;
  totalPending: number;
  urgentItems: number;
}

// ============== COMPARISON ==============

export interface PeriodComparisonData {
  metric: ComparisonMetric;
  currentValue: number;
  previousValue: number;
  absoluteChange: number;
  percentageChange: number;
  trend: TrendDirection;
  currentPeriodLabel: string;
  previousPeriodLabel: string;
}
