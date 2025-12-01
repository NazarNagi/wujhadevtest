import { PaymentMethodType, Currency, TripStatus, BookingStatus } from '../../enums';
import { SocialLinks, AvailableHours } from '../../../models/Guide';
import { ItineraryItem, MeetingPoint } from '../../../models/Trip';
import { TimeSlot, WeeklySchedule, BlockedDate } from '../../../models/AvailabilitySchedule';

// Re-export BookingFilters from main dto
export { BookingFilters } from '../index';

// ================= Authentication DTOs =================

/**
 * Guide registration DTO
 */
export interface GuideRegistrationDTO {
  email: string;
  phone: string;
  password: string;
  firstName: string;
  lastName: string;
  bio?: string;
  languages?: string[];
  specialties?: string[];
  hourlyRate?: number;
}

/**
 * Guide auth result
 */
export interface GuideAuthResult {
  guide: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  token: string;
  expiresAt: Date;
}

// ================= Profile DTOs =================

/**
 * Update guide profile DTO
 */
export interface UpdateGuideProfileDTO {
  firstName?: string;
  lastName?: string;
  phone?: string;
  bio?: string;
  languages?: string[];
  specialties?: string[];
  hourlyRate?: number;
  socialLinks?: SocialLinks;
}

// ================= Trip Management DTOs =================

/**
 * Create trip DTO
 */
export interface CreateTripDTO {
  title: string;
  description: string;
  destination: string;
  durationHours: number;
  durationDays?: number;
  maxParticipants: number;
  price: number;
  currency?: Currency;
  includedServices: string[];
  excludedServices: string[];
  meetingPoint: MeetingPoint;
  itinerary?: ItineraryItem[];
  startDates?: Date[];
  categories?: string[];
  languages?: string[];
  images?: string[];
}

/**
 * Update trip DTO
 */
export interface UpdateTripDTO {
  title?: string;
  description?: string;
  destination?: string;
  durationHours?: number;
  durationDays?: number;
  maxParticipants?: number;
  price?: number;
  includedServices?: string[];
  excludedServices?: string[];
  meetingPoint?: MeetingPoint;
  categories?: string[];
  languages?: string[];
}

/**
 * Trip filters for guide's own trips
 */
export interface TripFilters {
  status?: TripStatus;
  destination?: string;
  page?: number;
  limit?: number;
}

/**
 * Trip statistics
 */
export interface TripStats {
  tripId: string;
  totalBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  averageRating: number;
  reviewCount: number;
}

// ================= Availability DTOs =================

/**
 * Monthly availability response
 */
export interface MonthlyAvailability {
  month: number;
  year: number;
  days: {
    date: Date;
    isAvailable: boolean;
    slots: TimeSlot[];
    isBlocked: boolean;
    hasCustomSchedule: boolean;
  }[];
}

/**
 * Available slots response
 */
export interface AvailableSlots {
  guideId: string;
  date: Date;
  slots: TimeSlot[];
}

// ================= Booking Management DTOs =================

/**
 * Cancellation result
 */
export interface GuideCancellationResult {
  bookingId: string;
  status: string;
  refundAmount?: number;
  message: string;
}

// ================= Earnings & Payout DTOs =================

/**
 * Date filters
 */
export interface DateFilters {
  from?: Date;
  to?: Date;
  page?: number;
  limit?: number;
}

/**
 * Transaction filters
 */
export interface TransactionFilters extends DateFilters {
  type?: string;
  status?: string;
}

/**
 * Trip earnings
 */
export interface TripEarnings {
  tripId: string;
  tripTitle: string;
  totalBookings: number;
  grossEarnings: number;
  platformFees: number;
  netEarnings: number;
  currency: Currency;
}

/**
 * Monthly earnings
 */
export interface MonthlyEarnings {
  month: number;
  year: number;
  grossEarnings: number;
  platformFees: number;
  netEarnings: number;
  withdrawals: number;
  bookingCount: number;
  currency: Currency;
}

/**
 * Withdrawal request DTO
 */
export interface WithdrawalRequestDTO {
  amount: number;
  bankAccountId: string;
}

/**
 * Bank account DTO
 */
export interface BankAccountDTO {
  iban: string;
  bankName: string;
  accountHolderName: string;
  isDefault?: boolean;
}

// ================= Payment Method DTOs =================

/**
 * Guide payment method DTO (same as tourist)
 */
export interface GuidePaymentMethodDTO {
  type: PaymentMethodType;
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cardholderName: string;
  isDefault?: boolean;
}

// ================= Review DTOs =================

/**
 * Review filters
 */
export interface ReviewFilters {
  rating?: number;
  tripId?: string;
  page?: number;
  limit?: number;
}

/**
 * Review statistics
 */
export interface ReviewStats {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  responseRate: number;
}

// ================= Dashboard DTOs =================

/**
 * Guide dashboard stats
 */
export interface GuideDashboard {
  totalTrips: number;
  publishedTrips: number;
  draftTrips: number;
  totalBookings: number;
  pendingBookings: number;
  upcomingBookings: number;
  completedBookings: number;
  totalEarnings: number;
  pendingEarnings: number;
  availableBalance: number;
  averageRating: number;
  totalReviews: number;
  unreadNotifications: number;
}

/**
 * Performance metrics
 */
export interface PerformanceMetrics {
  period: 'week' | 'month' | 'year';
  bookingCount: number;
  bookingChange: number; // percentage change from previous period
  revenue: number;
  revenueChange: number;
  averageRating: number;
  ratingChange: number;
  responseRate: number;
  completionRate: number;
}

/**
 * Booking trends
 */
export interface BookingTrends {
  period: 'week' | 'month' | 'year';
  data: {
    date: string;
    bookings: number;
    revenue: number;
  }[];
}

/**
 * Revenue chart data
 */
export interface RevenueData {
  period: 'week' | 'month' | 'year';
  labels: string[];
  earnings: number[];
  withdrawals: number[];
  currency: Currency;
}
