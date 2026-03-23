/**
 * Booking Service for Registered Tourists
 * Handles booking operations for authenticated users
 */

import { Booking, BookingDetails } from '../../models/Booking';
import { CreateBookingDTO, BookingFilters, CancellationResult, PaginatedResult } from '../../types/dto';
import { BookingStatus, BookingType, PaymentStatus, Currency } from '../../types/enums';
import { getMockTripById } from '../../repositories/mockData/trips';
import { getMockGuideById } from '../../repositories/mockData/guides';
import { getMockTouristById } from '../../repositories/mockData/tourists';
import {
  addMockBooking,
  getMockBookingById,
  getMockBookingsByTourist,
  updateMockBooking,
} from '../../repositories/mockData/bookings';
import {
  getMockPaymentByBookingId,
  getMockTicketByBookingId,
  updateMockPayment,
  updateMockTicket,
  addMockNotification,
} from '../../repositories/mockData/stores';
import { generateId, generateBookingReference } from '../../utils/generators';
import { validateBooking } from '../shared/validationService';
import { sendBookingConfirmationEmail, sendCancellationEmail } from '../shared/emailService';
import { BOOKING, PAGINATION, PAYMENT } from '../../config/constants';
import { NotificationType, TicketStatus } from '../../types/enums';

/**
 * Custom error class for booking errors
 */
export class BookingError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'BookingError';
  }
}

/**
 * Creates a booking for a registered tourist
 * @param touristId - Tourist ID
 * @param data - Booking data
 * @returns Created booking
 * @throws BookingError if booking fails
 */
export async function createBooking(touristId: string, data: CreateBookingDTO): Promise<Booking> {
  // Get tourist
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new BookingError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  // Verify user has tourist role (defense in depth)
  if (tourist.role !== 'TOURIST') {
    throw new BookingError(
      'Only tourists can create trip bookings',
      'INVALID_USER_ROLE'
    );
  }

  // Get trip
  const trip = getMockTripById(data.tripId);
  if (!trip) {
    throw new BookingError('Trip not found', 'TRIP_NOT_FOUND');
  }

  // Prevent guides from booking their own trips
  if (trip.guideId === touristId) {
    throw new BookingError(
      'Guides cannot book their own trips',
      'SELF_BOOKING_NOT_ALLOWED'
    );
  }

  // Validate booking
  const validation = validateBooking({
    numberOfPeople: data.numberOfPeople,
    tripDate: new Date(data.tripDate),
    tripMaxParticipants: trip.maxParticipants,
    tripCurrentParticipants: trip.currentParticipants,
  });
  if (!validation.isValid) {
    throw new BookingError(validation.errors.join(', '), 'VALIDATION_ERROR');
  }

  // Check if the trip date is available
  const tripDateStr = new Date(data.tripDate).toDateString();
  const isDateAvailable = trip.startDates.some(
    (date) => new Date(date).toDateString() === tripDateStr
  );
  if (!isDateAvailable) {
    throw new BookingError('Selected date is not available for this trip', 'DATE_NOT_AVAILABLE');
  }

  // Calculate total price
  const totalPrice = trip.price * data.numberOfPeople;

  // Create booking
  const booking: Booking = {
    id: generateId(),
    bookingReference: generateBookingReference(),
    tripId: data.tripId,
    guideId: trip.guideId,
    touristId,
    bookingType: BookingType.TRIP,
    numberOfPeople: data.numberOfPeople,
    totalPrice,
    currency: trip.currency,
    status: BookingStatus.CONFIRMED, // Auto-confirm for demo mode (no real payment processing)
    bookingDate: new Date(),
    tripDate: new Date(data.tripDate),
    specialRequests: data.specialRequests,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Save booking
  addMockBooking(booking);

  // Update trip's current participants count
  const { updateMockTrip } = require('../../repositories/mockData/trips');
  updateMockTrip(data.tripId, {
    currentParticipants: trip.currentParticipants + data.numberOfPeople,
    updatedAt: new Date(),
  });

  return booking;
}

/**
 * Gets all bookings for a tourist
 * @param touristId - Tourist ID
 * @param filters - Optional filters
 * @returns List of bookings
 */
export async function getMyBookings(
  touristId: string,
  filters?: BookingFilters
): Promise<Booking[]> {
  let bookings = getMockBookingsByTourist(touristId);

  // Apply status filter
  if (filters?.status) {
    bookings = bookings.filter((b) => b.status === filters.status);
  }

  // Apply date filters
  if (filters?.dateFrom) {
    bookings = bookings.filter((b) => new Date(b.tripDate) >= new Date(filters.dateFrom!));
  }
  if (filters?.dateTo) {
    bookings = bookings.filter((b) => new Date(b.tripDate) <= new Date(filters.dateTo!));
  }

  // Sort by booking date (most recent first)
  bookings.sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime());

  // Apply pagination if provided
  if (filters?.page && filters?.limit) {
    const startIndex = (filters.page - 1) * filters.limit;
    bookings = bookings.slice(startIndex, startIndex + filters.limit);
  }

  return bookings;
}

/**
 * Gets detailed booking information
 * @param touristId - Tourist ID
 * @param bookingId - Booking ID
 * @returns Booking details
 * @throws BookingError if not found or unauthorized
 */
export async function getBookingDetails(
  touristId: string,
  bookingId: string
): Promise<BookingDetails> {
  const booking = getMockBookingById(bookingId);

  if (!booking) {
    throw new BookingError('Booking not found', 'NOT_FOUND');
  }

  // Verify ownership
  if (booking.touristId !== touristId) {
    throw new BookingError('Unauthorized access to booking', 'UNAUTHORIZED');
  }

  // Get trip details
  const trip = getMockTripById(booking.tripId);
  if (!trip) {
    throw new BookingError('Trip not found', 'TRIP_NOT_FOUND');
  }

  // Get guide details
  let guide;
  if (booking.guideId) {
    const guideData = getMockGuideById(booking.guideId);
    if (guideData) {
      guide = {
        id: guideData.id,
        firstName: guideData.firstName,
        lastName: guideData.lastName,
        phone: guideData.phone,
        profileImage: guideData.profileImage,
      };
    }
  }

  // Get payment info
  const payment = getMockPaymentByBookingId(booking.id);
  let paymentInfo;
  if (payment) {
    paymentInfo = {
      id: payment.id,
      status: payment.status,
      amount: payment.amount,
      paidAt: payment.paidAt,
    };
  }

  // Get ticket info
  const ticket = getMockTicketByBookingId(booking.id);
  let ticketInfo;
  if (ticket) {
    ticketInfo = {
      id: ticket.id,
      ticketNumber: ticket.ticketNumber,
      qrCode: ticket.qrCode,
      status: ticket.status,
    };
  }

  return {
    ...booking,
    trip: {
      id: trip.id,
      title: trip.title,
      destination: trip.destination,
      meetingPoint: {
        name: trip.meetingPoint.name,
        address: trip.meetingPoint.address,
      },
      duration: trip.durationHours,
      images: trip.images,
    },
    guide,
    payment: paymentInfo,
    ticket: ticketInfo,
  };
}

/**
 * Cancels a booking
 * @param touristId - Tourist ID
 * @param bookingId - Booking ID
 * @param reason - Cancellation reason
 * @returns Cancellation result
 * @throws BookingError if cancellation fails
 */
export async function cancelBooking(
  touristId: string,
  bookingId: string,
  reason?: string
): Promise<CancellationResult> {
  const booking = getMockBookingById(bookingId);

  if (!booking) {
    throw new BookingError('Booking not found', 'NOT_FOUND');
  }

  // Verify ownership
  if (booking.touristId !== touristId) {
    throw new BookingError('Unauthorized access to booking', 'UNAUTHORIZED');
  }

  // Check if booking can be cancelled
  if (booking.status === BookingStatus.CANCELLED) {
    throw new BookingError('Booking is already cancelled', 'ALREADY_CANCELLED');
  }

  if (booking.status === BookingStatus.COMPLETED) {
    throw new BookingError('Cannot cancel a completed booking', 'CANNOT_CANCEL_COMPLETED');
  }

  // Calculate refund based on cancellation policy
  const hoursUntilTrip = (new Date(booking.tripDate).getTime() - Date.now()) / (1000 * 60 * 60);
  let refundAmount = 0;
  let refundStatus = 'NONE';

  const payment = getMockPaymentByBookingId(bookingId);
  if (payment && payment.status === PaymentStatus.COMPLETED) {
    if (hoursUntilTrip >= BOOKING.FREE_CANCELLATION_HOURS) {
      // Full refund
      refundAmount = payment.amount;
      refundStatus = 'FULL_REFUND';
    } else if (hoursUntilTrip > 0) {
      // Partial refund (deduct cancellation fee)
      const feeAmount = (payment.amount * BOOKING.CANCELLATION_FEE_PERCENT) / 100;
      refundAmount = payment.amount - feeAmount;
      refundStatus = 'PARTIAL_REFUND';
    }
    // No refund if trip has already started

    if (refundAmount > 0) {
      updateMockPayment(payment.id, {
        status: PaymentStatus.REFUNDED,
        refundedAt: new Date(),
      });
    }
  }

  // Update booking status
  updateMockBooking(bookingId, {
    status: BookingStatus.CANCELLED,
    cancellationReason: reason,
  });

  // Cancel ticket if exists
  const ticket = getMockTicketByBookingId(bookingId);
  if (ticket) {
    updateMockTicket(ticket.id, { status: TicketStatus.CANCELLED });
  }

  // Update trip's current participants count
  const trip = getMockTripById(booking.tripId);
  if (trip) {
    const { updateMockTrip } = require('../../repositories/mockData/trips');
    updateMockTrip(booking.tripId, {
      currentParticipants: Math.max(0, trip.currentParticipants - booking.numberOfPeople),
      updatedAt: new Date(),
    });
  }

  // Get tourist for email
  const tourist = getMockTouristById(touristId);
  if (tourist) {
    // Send cancellation email
    await sendCancellationEmail(
      tourist.email,
      `${tourist.firstName} ${tourist.lastName}`,
      booking.bookingReference,
      refundAmount
    );

    // Create notification
    addMockNotification({
      id: generateId(),
      userId: touristId,
      type: NotificationType.BOOKING_CANCELLED,
      title: 'Booking Cancelled',
      message: `Your booking ${booking.bookingReference} has been cancelled.${refundAmount > 0 ? ` A refund of SAR ${refundAmount.toFixed(2)} will be processed.` : ''}`,
      data: { bookingId, refundAmount },
      isRead: false,
      createdAt: new Date(),
    });
  }

  return {
    bookingId,
    status: BookingStatus.CANCELLED,
    refundAmount: refundAmount > 0 ? refundAmount : undefined,
    refundStatus: refundAmount > 0 ? refundStatus : undefined,
    message:
      refundAmount > 0
        ? `Booking cancelled. Refund of SAR ${refundAmount.toFixed(2)} will be processed within ${PAYMENT.REFUND_PROCESSING_DAYS} business days.`
        : 'Booking cancelled. No refund applicable based on cancellation policy.',
  };
}

/**
 * Reschedules a booking to a new date
 * @param touristId - Tourist ID
 * @param bookingId - Booking ID
 * @param newDate - New trip date
 * @returns Updated booking
 * @throws BookingError if rescheduling fails
 */
export async function rescheduleBooking(
  touristId: string,
  bookingId: string,
  newDate: Date
): Promise<Booking> {
  const booking = getMockBookingById(bookingId);

  if (!booking) {
    throw new BookingError('Booking not found', 'NOT_FOUND');
  }

  // Verify ownership
  if (booking.touristId !== touristId) {
    throw new BookingError('Unauthorized access to booking', 'UNAUTHORIZED');
  }

  // Check if booking can be rescheduled
  if (booking.status === BookingStatus.CANCELLED) {
    throw new BookingError('Cannot reschedule a cancelled booking', 'CANNOT_RESCHEDULE_CANCELLED');
  }

  if (booking.status === BookingStatus.COMPLETED) {
    throw new BookingError('Cannot reschedule a completed booking', 'CANNOT_RESCHEDULE_COMPLETED');
  }

  // Get trip to verify new date is available
  const trip = getMockTripById(booking.tripId);
  if (!trip) {
    throw new BookingError('Trip not found', 'TRIP_NOT_FOUND');
  }

  const newDateStr = new Date(newDate).toDateString();
  const isDateAvailable = trip.startDates.some(
    (date) => new Date(date).toDateString() === newDateStr
  );
  if (!isDateAvailable) {
    throw new BookingError('New date is not available for this trip', 'DATE_NOT_AVAILABLE');
  }

  // Validate new date
  const validation = validateBooking({
    numberOfPeople: booking.numberOfPeople,
    tripDate: newDate,
    tripMaxParticipants: trip.maxParticipants,
    tripCurrentParticipants: trip.currentParticipants,
  });
  if (!validation.isValid) {
    throw new BookingError(validation.errors.join(', '), 'VALIDATION_ERROR');
  }

  // Update booking
  const updatedBooking = updateMockBooking(bookingId, { tripDate: newDate });

  if (!updatedBooking) {
    throw new BookingError('Failed to reschedule booking', 'UPDATE_FAILED');
  }

  // Update ticket if exists
  const ticket = getMockTicketByBookingId(bookingId);
  if (ticket) {
    updateMockTicket(ticket.id, { tripDate: newDate });
  }

  return updatedBooking;
}
