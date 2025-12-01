/**
 * Booking Lookup Service
 * Allows guests (and anyone) to look up their booking using reference code and email
 * Similar to flight ticket lookup systems
 */

import { Booking } from '../../models/Booking';
import { Ticket } from '../../models/Ticket';
import { Invoice } from '../../models/Invoice';
import {
  BookingLookupResult,
  CancellationEligibility,
  BookingCancellationResult,
} from '../../types/dto/bookingLookup';
import { BookingStatus, PaymentStatus, TicketStatus } from '../../types/enums';
import { getMockBookingByReference, updateMockBooking } from '../../repositories/mockData/bookings';
import { getMockTripById } from '../../repositories/mockData/trips';
import { getMockGuideById } from '../../repositories/mockData/guides';
import { getMockTouristById } from '../../repositories/mockData/tourists';
import {
  getMockTicketByBookingId,
  getMockPaymentByBookingId,
  getMockInvoiceByPaymentId,
  updateMockPayment,
  updateMockTicket,
} from '../../repositories/mockData/stores';
import { generateTicketPDF, generateInvoicePDF } from '../shared/pdfService';
import { sendCancellationEmail } from '../shared/emailService';
import { BOOKING } from '../../config/constants';

/**
 * Custom error class for booking lookup errors
 */
export class BookingLookupError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'BookingLookupError';
  }
}

/**
 * Get guest name from booking
 */
function getGuestName(booking: Booking): string {
  if (booking.guestInfo) {
    return `${booking.guestInfo.firstName} ${booking.guestInfo.lastName}`;
  }
  if (booking.touristId) {
    const tourist = getMockTouristById(booking.touristId);
    if (tourist) {
      return `${tourist.firstName} ${tourist.lastName}`;
    }
  }
  return 'Guest';
}

/**
 * Get email from booking
 */
function getBookingEmail(booking: Booking): string | null {
  if (booking.guestInfo) {
    return booking.guestInfo.email;
  }
  if (booking.touristId) {
    const tourist = getMockTouristById(booking.touristId);
    if (tourist) {
      return tourist.email;
    }
  }
  return null;
}

/**
 * Validate booking reference and email match
 */
function validateBookingAccess(
  bookingReference: string,
  email: string
): Booking {
  const booking = getMockBookingByReference(bookingReference);

  if (!booking) {
    throw new BookingLookupError('Booking not found', 'NOT_FOUND');
  }

  // Verify email matches
  const bookingEmail = getBookingEmail(booking);
  if (!bookingEmail || bookingEmail.toLowerCase() !== email.toLowerCase()) {
    throw new BookingLookupError(
      'Email does not match booking',
      'EMAIL_MISMATCH'
    );
  }

  return booking;
}

/**
 * Calculate cancellation deadline
 */
function getCancellationDeadline(tripDate: Date): Date {
  const deadline = new Date(tripDate);
  deadline.setHours(deadline.getHours() - BOOKING.FREE_CANCELLATION_HOURS);
  return deadline;
}

/**
 * Check if booking can be cancelled
 */
function canCancelBooking(booking: Booking): boolean {
  if (
    booking.status === BookingStatus.CANCELLED ||
    booking.status === BookingStatus.COMPLETED
  ) {
    return false;
  }

  const now = new Date();
  const tripDate = new Date(booking.tripDate);

  // Cannot cancel after trip has started
  if (tripDate <= now) {
    return false;
  }

  return true;
}

/**
 * Lookup a booking by reference code and email
 * Available to anyone (no auth required)
 */
export async function lookupBooking(data: {
  bookingReference: string;
  email: string;
}): Promise<BookingLookupResult> {
  try {
    const booking = validateBookingAccess(data.bookingReference, data.email);

    // Get trip details
    const trip = getMockTripById(booking.tripId);
    if (!trip) {
      return {
        found: false,
        error: 'Trip information not available',
      };
    }

    // Get guide details
    const guide = booking.guideId
      ? getMockGuideById(booking.guideId)
      : null;

    // Get ticket info
    const ticket = getMockTicketByBookingId(booking.id);

    // Get payment/invoice info
    const payment = getMockPaymentByBookingId(booking.id);
    const invoice = payment ? getMockInvoiceByPaymentId(payment.id) : null;

    // Calculate cancellation info
    const cancellationDeadline = getCancellationDeadline(booking.tripDate);
    const canCancel = canCancelBooking(booking);

    return {
      found: true,
      booking: {
        reference: booking.bookingReference,
        status: booking.status,
        tripTitle: trip.title,
        tripDestination: trip.destination,
        tripDate: booking.tripDate,
        numberOfPeople: booking.numberOfPeople,
        totalPrice: booking.totalPrice,
        currency: booking.currency,
        guestName: getGuestName(booking),
        meetingPoint: `${trip.meetingPoint.name}, ${trip.meetingPoint.address}`,
        guideName: guide
          ? `${guide.firstName} ${guide.lastName}`
          : 'To be assigned',
        guidePhone: guide?.phone || 'N/A',
        canCancel,
        cancellationDeadline: canCancel ? cancellationDeadline : undefined,
        hasTicket: !!ticket && ticket.status !== TicketStatus.CANCELLED,
        hasInvoice: !!invoice,
      },
    };
  } catch (error) {
    if (error instanceof BookingLookupError) {
      return {
        found: false,
        error: error.message,
      };
    }
    throw error;
  }
}

/**
 * Get ticket for a looked-up booking
 */
export async function getTicketByLookup(data: {
  bookingReference: string;
  email: string;
}): Promise<Ticket> {
  const booking = validateBookingAccess(data.bookingReference, data.email);

  const ticket = getMockTicketByBookingId(booking.id);
  if (!ticket) {
    throw new BookingLookupError(
      'Ticket not found for this booking',
      'TICKET_NOT_FOUND'
    );
  }

  if (ticket.status === TicketStatus.CANCELLED) {
    throw new BookingLookupError('Ticket has been cancelled', 'TICKET_CANCELLED');
  }

  return ticket;
}

/**
 * Get invoice for a looked-up booking
 */
export async function getInvoiceByLookup(data: {
  bookingReference: string;
  email: string;
}): Promise<Invoice> {
  const booking = validateBookingAccess(data.bookingReference, data.email);

  const payment = getMockPaymentByBookingId(booking.id);
  if (!payment) {
    throw new BookingLookupError(
      'Payment not found for this booking',
      'PAYMENT_NOT_FOUND'
    );
  }

  const invoice = getMockInvoiceByPaymentId(payment.id);
  if (!invoice) {
    throw new BookingLookupError(
      'Invoice not found for this booking',
      'INVOICE_NOT_FOUND'
    );
  }

  return invoice;
}

/**
 * Download ticket PDF via lookup
 */
export async function downloadTicketByLookup(data: {
  bookingReference: string;
  email: string;
}): Promise<Buffer> {
  const ticket = await getTicketByLookup(data);
  return generateTicketPDF(ticket);
}

/**
 * Download invoice PDF via lookup
 */
export async function downloadInvoiceByLookup(data: {
  bookingReference: string;
  email: string;
}): Promise<Buffer> {
  const invoice = await getInvoiceByLookup(data);
  return generateInvoicePDF(invoice);
}

/**
 * Check if booking can be cancelled (based on cancellation policy)
 */
export async function canCancelBookingByLookup(data: {
  bookingReference: string;
  email: string;
}): Promise<CancellationEligibility> {
  const booking = validateBookingAccess(data.bookingReference, data.email);

  // Check if already cancelled
  if (booking.status === BookingStatus.CANCELLED) {
    return {
      eligible: false,
      reason: 'Booking has already been cancelled',
    };
  }

  // Check if completed
  if (booking.status === BookingStatus.COMPLETED) {
    return {
      eligible: false,
      reason: 'Cannot cancel a completed booking',
    };
  }

  const now = new Date();
  const tripDate = new Date(booking.tripDate);
  const hoursUntilTrip =
    (tripDate.getTime() - now.getTime()) / (1000 * 60 * 60);

  // Check if trip has already started
  if (hoursUntilTrip <= 0) {
    return {
      eligible: false,
      reason: 'Cannot cancel after trip has started',
    };
  }

  const deadline = getCancellationDeadline(booking.tripDate);
  const payment = getMockPaymentByBookingId(booking.id);
  const paidAmount = payment?.amount || booking.totalPrice;

  // Full refund if before deadline
  if (hoursUntilTrip >= BOOKING.FREE_CANCELLATION_HOURS) {
    return {
      eligible: true,
      deadline,
      refundAmount: paidAmount,
      refundPercentage: 100,
    };
  }

  // Partial refund after deadline but before trip
  const refundPercentage = 100 - BOOKING.CANCELLATION_FEE_PERCENT;
  const refundAmount = (paidAmount * refundPercentage) / 100;

  return {
    eligible: true,
    reason: `Cancellation within ${BOOKING.FREE_CANCELLATION_HOURS} hours of trip. ${BOOKING.CANCELLATION_FEE_PERCENT}% fee applies.`,
    deadline,
    refundAmount,
    refundPercentage,
  };
}

/**
 * Cancel booking via lookup (if eligible)
 */
export async function cancelBookingByLookup(data: {
  bookingReference: string;
  email: string;
  reason?: string;
}): Promise<BookingCancellationResult> {
  // First check eligibility
  const eligibility = await canCancelBookingByLookup({
    bookingReference: data.bookingReference,
    email: data.email,
  });

  if (!eligibility.eligible) {
    return {
      success: false,
      bookingReference: data.bookingReference,
      status: BookingStatus.PENDING, // Will be overwritten below
      message: eligibility.reason || 'Booking cannot be cancelled',
    };
  }

  // Get booking again for the actual cancellation
  const booking = validateBookingAccess(data.bookingReference, data.email);

  // Update booking status
  updateMockBooking(booking.id, {
    status: BookingStatus.CANCELLED,
    cancellationReason: data.reason,
  });

  // Update payment status to refunded if applicable
  const payment = getMockPaymentByBookingId(booking.id);
  if (payment && payment.status === PaymentStatus.COMPLETED) {
    updateMockPayment(payment.id, {
      status: PaymentStatus.REFUNDED,
      refundedAt: new Date(),
    });
  }

  // Cancel ticket if exists
  const ticket = getMockTicketByBookingId(booking.id);
  if (ticket) {
    updateMockTicket(ticket.id, { status: TicketStatus.CANCELLED });
  }

  // Send cancellation email
  const bookingEmail = getBookingEmail(booking);
  if (bookingEmail) {
    await sendCancellationEmail(
      bookingEmail,
      getGuestName(booking),
      booking.bookingReference,
      eligibility.refundAmount || 0
    );
  }

  return {
    success: true,
    bookingReference: booking.bookingReference,
    status: BookingStatus.CANCELLED,
    refundAmount: eligibility.refundAmount,
    refundPercentage: eligibility.refundPercentage,
    message: eligibility.refundAmount
      ? `Booking cancelled. Refund of ${booking.currency} ${eligibility.refundAmount?.toFixed(2)} (${eligibility.refundPercentage}%) will be processed.`
      : 'Booking cancelled. No refund applicable.',
  };
}
