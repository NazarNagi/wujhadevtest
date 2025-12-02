/**
 * Booking Management DTOs
 */

import { BookingStatus, BookingType, Currency, PaymentStatus } from '../../enums';

/**
 * Admin booking list item
 */
export interface AdminBookingListItem {
  /** Booking ID */
  id: string;
  /** Booking reference */
  bookingReference: string;
  /** Trip ID */
  tripId: string;
  /** Trip title */
  tripTitle: string;
  /** Guide ID */
  guideId?: string;
  /** Guide name */
  guideName?: string;
  /** Tourist ID */
  touristId?: string;
  /** Tourist name */
  touristName: string;
  /** Booking type */
  bookingType: BookingType;
  /** Number of people */
  numberOfPeople: number;
  /** Total price */
  totalPrice: number;
  /** Currency */
  currency: Currency;
  /** Booking status */
  status: BookingStatus;
  /** Trip date */
  tripDate: Date;
  /** Booking date */
  bookingDate: Date;
  /** Payment status */
  paymentStatus?: PaymentStatus;
}

/**
 * Detailed booking information for admin view
 */
export interface AdminBookingDetails extends AdminBookingListItem {
  /** Tourist email */
  touristEmail: string;
  /** Tourist phone */
  touristPhone: string;
  /** Special requests */
  specialRequests?: string;
  /** Cancellation reason */
  cancellationReason?: string;
  /** Cancelled by admin */
  cancelledByAdmin?: boolean;
  /** Admin cancellation details */
  adminCancellationDetails?: {
    adminId: string;
    reason: string;
    cancelledAt: Date;
  };
  /** Refund details */
  refundDetails?: {
    amount: number;
    processedAt: Date;
    processedBy: string;
    notes?: string;
  };
  /** Created at */
  createdAt: Date;
  /** Updated at */
  updatedAt: Date;
}

/**
 * Result of admin booking cancellation
 */
export interface AdminBookingCancellationResult {
  /** Cancelled booking */
  booking: AdminBookingDetails;
  /** Whether refund was initiated */
  refundInitiated: boolean;
  /** Refund amount if applicable */
  refundAmount?: number;
  /** Cancellation timestamp */
  cancelledAt: Date;
}

/**
 * Data for admin booking cancellation
 */
export interface AdminCancellationData {
  /** Reason for cancellation */
  reason: string;
  /** Whether to process refund */
  processRefund: boolean;
  /** Refund percentage (0-100) */
  refundPercentage?: number;
  /** Notes */
  notes?: string;
}

/**
 * Result of refund processing
 */
export interface RefundResult {
  /** Booking ID */
  bookingId: string;
  /** Original amount */
  originalAmount: number;
  /** Refund amount */
  refundAmount: number;
  /** Refund percentage */
  refundPercentage: number;
  /** Processing status */
  status: 'processed' | 'pending' | 'failed';
  /** Processed at */
  processedAt: Date;
  /** Processed by */
  processedBy: string;
  /** Notes */
  notes?: string;
}

/**
 * Data for refund processing
 */
export interface RefundData {
  /** Refund amount */
  amount: number;
  /** Notes */
  notes?: string;
}

/**
 * Booking statistics for admin dashboard
 */
export interface BookingStats {
  /** Total bookings */
  total: number;
  /** Pending bookings */
  pending: number;
  /** Confirmed bookings */
  confirmed: number;
  /** Completed bookings */
  completed: number;
  /** Cancelled bookings */
  cancelled: number;
  /** Bookings today */
  today: number;
  /** Bookings this week */
  thisWeek: number;
  /** Bookings this month */
  thisMonth: number;
  /** Total revenue */
  totalRevenue: number;
  /** Revenue this month */
  revenueThisMonth: number;
  /** Admin cancelled count */
  adminCancelled: number;
  /** Total refunds processed */
  totalRefunds: number;
}

/**
 * Filters for booking management list
 */
export interface BookingManagementFilters {
  /** Filter by booking status */
  status?: BookingStatus;
  /** Filter by booking type */
  bookingType?: BookingType;
  /** Filter by guide ID */
  guideId?: string;
  /** Filter by tourist ID */
  touristId?: string;
  /** Filter by trip ID */
  tripId?: string;
  /** Filter by date range start */
  fromDate?: Date;
  /** Filter by date range end */
  toDate?: Date;
  /** Search term (reference or name) */
  search?: string;
  /** Sort by field */
  sortBy?: 'bookingDate' | 'tripDate' | 'totalPrice' | 'status';
  /** Sort order */
  order?: 'asc' | 'desc';
  /** Page number */
  page?: number;
  /** Items per page */
  limit?: number;
}
