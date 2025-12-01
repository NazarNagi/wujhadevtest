/**
 * Booking Lookup DTOs
 * Data transfer objects for guest booking lookup feature
 */

import { BookingStatus, Currency } from '../enums';

/**
 * Input for looking up a booking
 */
export interface BookingLookupInput {
  bookingReference: string;
  email: string;
}

/**
 * Result of a booking lookup
 */
export interface BookingLookupResult {
  found: boolean;
  booking?: {
    reference: string;
    status: BookingStatus;
    tripTitle: string;
    tripDestination: string;
    tripDate: Date;
    numberOfPeople: number;
    totalPrice: number;
    currency: Currency;
    guestName: string;
    meetingPoint: string;
    guideName: string;
    guidePhone: string;
    canCancel: boolean;
    cancellationDeadline?: Date;
    hasTicket: boolean;
    hasInvoice: boolean;
  };
  error?: string;
}

/**
 * Eligibility check result for cancellation
 */
export interface CancellationEligibility {
  eligible: boolean;
  reason?: string;
  deadline?: Date;
  refundAmount?: number;
  refundPercentage?: number;
}

/**
 * Result of a booking cancellation
 */
export interface BookingCancellationResult {
  success: boolean;
  bookingReference: string;
  status: BookingStatus;
  refundAmount?: number;
  refundPercentage?: number;
  message: string;
}
