/**
 * Admin Dashboard DTOs
 * Types for dashboard analytics and reporting
 */

import { Currency } from '../../enums';

/**
 * Analytics time period
 */
export type AnalyticsPeriod = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';

/**
 * Metric types for period comparison
 */
export type ComparisonMetric = 'revenue' | 'bookings' | 'users' | 'guides' | 'trips' | 'reviews';

/**
 * Trend direction for metrics
 */
export type TrendDirection = 'up' | 'down' | 'stable';

/**
 * Summary card data
 */
export interface SummaryCard {
  title: string;
  value: number;
  formattedValue: string;
  change: number;
  changePercentage: number;
  trend: TrendDirection;
  period: AnalyticsPeriod;
}

/**
 * Dashboard summary containing all summary cards
 */
export interface DashboardSummary {
  totalRevenue: SummaryCard;
  totalBookings: SummaryCard;
  totalUsers: SummaryCard;
  totalGuides: SummaryCard;
  activeTrips: SummaryCard;
  pendingApprovals: SummaryCard;
  pendingWithdrawals: SummaryCard;
  averageRating: SummaryCard;
}

/**
 * Chart data point for timeline charts
 */
export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

/**
 * Revenue analytics data
 */
export interface RevenueAnalytics {
  totalRevenue: number;
  platformEarnings: number;
  guideEarnings: number;
  currency: Currency;
  period: AnalyticsPeriod;
  startDate: Date;
  endDate: Date;
  timeline: ChartDataPoint[];
  comparisonWithPrevious: {
    change: number;
    changePercentage: number;
    trend: TrendDirection;
  };
}

/**
 * Revenue by category data
 */
export interface RevenueByCategoryData {
  period: AnalyticsPeriod;
  categories: {
    category: string;
    revenue: number;
    bookings: number;
    percentage: number;
  }[];
  topCategory: string;
}

/**
 * Revenue by destination data
 */
export interface RevenueByDestinationData {
  period: AnalyticsPeriod;
  destinations: {
    destination: string;
    revenue: number;
    bookings: number;
    percentage: number;
  }[];
  topDestination: string;
}

/**
 * Status count for bookings
 */
export interface StatusCount {
  status: string;
  count: number;
  percentage: number;
}

/**
 * Booking analytics data
 */
export interface BookingAnalytics {
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  completedBookings: number;
  conversionRate: number;
  cancellationRate: number;
  period: AnalyticsPeriod;
  timeline: ChartDataPoint[];
  statusBreakdown: StatusCount[];
  guestVsRegistered: {
    guest: number;
    registered: number;
    guestPercentage: number;
  };
}

/**
 * Booking funnel data
 */
export interface BookingFunnelData {
  period: AnalyticsPeriod;
  stages: {
    stage: string;
    count: number;
    conversionRate: number;
    dropOffRate: number;
  }[];
  overallConversionRate: number;
}

/**
 * User growth analytics
 */
export interface UserGrowthAnalytics {
  totalTourists: number;
  totalGuides: number;
  newTouristsThisPeriod: number;
  newGuidesThisPeriod: number;
  period: AnalyticsPeriod;
  touristGrowthTimeline: ChartDataPoint[];
  guideGrowthTimeline: ChartDataPoint[];
  growthRate: {
    tourists: number;
    guides: number;
  };
}

/**
 * User activity metrics
 */
export interface UserActivityMetrics {
  dailyActiveUsers: number;
  weeklyActiveUsers: number;
  monthlyActiveUsers: number;
  averageSessionDuration: number;
  engagementRate: number;
  returningUsers: number;
  newUsers: number;
}

/**
 * Top guide item
 */
export interface TopGuideItem {
  guideId: string;
  name: string;
  profileImage?: string;
  rating: number;
  totalBookings: number;
  totalRevenue: number;
  completedTours: number;
}

/**
 * Top guides data
 */
export interface TopGuidesData {
  guides: TopGuideItem[];
  sortedBy: 'revenue' | 'bookings' | 'rating';
  period: AnalyticsPeriod;
}

/**
 * Guide performance distribution
 */
export interface GuidePerformanceDistribution {
  ratingDistribution: {
    range: string;
    count: number;
    percentage: number;
  }[];
  revenueDistribution: {
    range: string;
    count: number;
    percentage: number;
  }[];
  averageRating: number;
  averageRevenue: number;
}

/**
 * Top trip item
 */
export interface TopTripItem {
  tripId: string;
  title: string;
  destination: string;
  guideId: string;
  guideName: string;
  rating: number;
  totalBookings: number;
  totalRevenue: number;
  reviewCount: number;
}

/**
 * Top trips data
 */
export interface TopTripsData {
  trips: TopTripItem[];
  sortedBy: 'revenue' | 'bookings' | 'rating';
  period: AnalyticsPeriod;
}

/**
 * Destination statistics
 */
export interface DestinationStat {
  destination: string;
  tripCount: number;
  bookingCount: number;
  totalRevenue: number;
  averageRating: number;
}

/**
 * Destination analytics data
 */
export interface DestinationAnalyticsData {
  destinations: DestinationStat[];
  mostPopular: string;
  highestRevenue: string;
  highestRated: string;
}

/**
 * Category analytics data
 */
export interface CategoryAnalyticsData {
  categories: {
    category: string;
    tripCount: number;
    bookingCount: number;
    totalRevenue: number;
    averageRating: number;
    percentage: number;
  }[];
  mostPopular: string;
}

/**
 * Platform earnings data
 */
export interface PlatformEarningsData {
  totalEarnings: number;
  platformFeePercentage: number;
  grossRevenue: number;
  guidePayouts: number;
  currency: Currency;
  period: AnalyticsPeriod;
  timeline: ChartDataPoint[];
  projectedMonthlyEarnings: number;
}

/**
 * Withdrawal analytics data
 */
export interface WithdrawalAnalyticsData {
  totalWithdrawals: number;
  totalAmount: number;
  pendingCount: number;
  pendingAmount: number;
  processingCount: number;
  processingAmount: number;
  completedCount: number;
  completedAmount: number;
  rejectedCount: number;
  currency: Currency;
  period: AnalyticsPeriod;
  averageProcessingTime: number;
  timeline: ChartDataPoint[];
}

/**
 * Refund analytics data
 */
export interface RefundAnalyticsData {
  totalRefunds: number;
  totalAmount: number;
  refundRate: number;
  averageRefundAmount: number;
  currency: Currency;
  period: AnalyticsPeriod;
  timeline: ChartDataPoint[];
  reasonBreakdown: {
    reason: string;
    count: number;
    percentage: number;
  }[];
}

/**
 * Activity item for recent activity feed
 */
export interface ActivityItem {
  id: string;
  type: 'booking' | 'guide_application' | 'withdrawal' | 'review' | 'refund' | 'trip' | 'user';
  action: string;
  description: string;
  actorId?: string;
  actorName?: string;
  targetId?: string;
  targetName?: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

/**
 * Recent activity data
 */
export interface RecentActivityData {
  activities: ActivityItem[];
  totalCount: number;
  lastUpdated: Date;
}

/**
 * Pending actions data
 */
export interface PendingActionsData {
  pendingGuideApprovals: number;
  pendingWithdrawals: number;
  reportedReviews: number;
  pendingRefunds: number;
  totalPending: number;
}

/**
 * Period comparison data
 */
export interface PeriodComparisonData {
  metric: ComparisonMetric;
  currentPeriod: {
    period: AnalyticsPeriod;
    value: number;
    startDate: Date;
    endDate: Date;
  };
  previousPeriod: {
    period: AnalyticsPeriod;
    value: number;
    startDate: Date;
    endDate: Date;
  };
  change: number;
  changePercentage: number;
  trend: TrendDirection;
}

/**
 * Complete dashboard overview
 */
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
