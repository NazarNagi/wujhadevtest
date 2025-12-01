/**
 * Booking Management Service for Guide
 * Handles viewing and managing bookings for guide's trips
 */

import { Booking, BookingDetails } from '../../models/Booking';
import { CustomGuideBooking } from '../../models/CustomGuideBooking';
import { BookingStatus, Currency } from '../../types/enums';
import { BookingFilters, GuideCancellationResult } from '../../types/dto/guide';
import { getMockGuideById, updateMockGuide } from '../../repositories/mockData/guides';
import { getMockTripById, getMockTripsByGuide } from '../../repositories/mockData/trips';
import { getMockTouristById } from '../../repositories/mockData/tourists';
import {
  getMockBookings,
  getMockBookingById,
  getMockBookingsByTrip,
  updateMockBooking,
  getMockCustomGuideBookingsByGuide,
  getMockCustomGuideBookingById,
  updateMockCustomGuideBooking,
} from '../../repositories/mockData/bookings';
import {
  getMockPaymentByBookingId,
  getMockTicketByBookingId,
} from '../../repositories/mockData/stores';
import {
  getMockGuideEarnings,
  updateMockGuideEarnings,
  addMockTransaction,
} from '../../repositories/mockData/guideStores';
import { TransactionType, TransactionStatus } from '../../models/Transaction';
import { generateId } from '../../utils/generators';
import { PLATFORM, BOOKING } from '../../config/constants';

/**
 * Custom error class for booking management errors
 */
export class BookingManagementError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'BookingManagementError';
  }
}

/**
 * Gets all bookings for a guide's trips
 * @param guideId - Guide ID
 * @param filters - Optional filters
 * @returns List of bookings
 */
export async function getMyBookings(guideId: string, filters?: BookingFilters): Promise<Booking[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new BookingManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  // Get all trips for this guide
  const myTrips = getMockTripsByGuide(guideId);
  const tripIds = myTrips.map((t) => t.id);

  // Get bookings for these trips
  let bookings = getMockBookings().filter((b) => tripIds.includes(b.tripId));

  // Apply filters
  if (filters?.status) {
    bookings = bookings.filter((b) => b.status === filters.status);
  }

  if (filters?.dateFrom) {
    bookings = bookings.filter((b) => new Date(b.tripDate) >= new Date(filters.dateFrom!));
  }

  if (filters?.dateTo) {
    bookings = bookings.filter((b) => new Date(b.tripDate) <= new Date(filters.dateTo!));
  }

  // Pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || 10;
  const start = (page - 1) * limit;

  return bookings.slice(start, start + limit);
}

/**
 * Gets booking details
 * @param guideId - Guide ID
 * @param bookingId - Booking ID
 * @returns Booking details
 */
export async function getBookingDetails(guideId: string, bookingId: string): Promise<BookingDetails> {
  const booking = getMockBookingById(bookingId);

  if (!booking) {
    throw new BookingManagementError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  // Verify guide owns this trip
  const trip = getMockTripById(booking.tripId);
  if (!trip || trip.guideId !== guideId) {
    throw new BookingManagementError('Unauthorized: This booking is not for your trip', 'UNAUTHORIZED');
  }

  const guide = getMockGuideById(guideId);
  const payment = getMockPaymentByBookingId(bookingId);
  const ticket = getMockTicketByBookingId(bookingId);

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
    guide: guide
      ? {
          id: guide.id,
          firstName: guide.firstName,
          lastName: guide.lastName,
          phone: guide.phone,
          profileImage: guide.profileImage,
        }
      : undefined,
    payment: payment
      ? {
          id: payment.id,
          status: payment.status,
          amount: payment.amount,
          paidAt: payment.paidAt,
        }
      : undefined,
    ticket: ticket
      ? {
          id: ticket.id,
          ticketNumber: ticket.ticketNumber,
          qrCode: ticket.qrCode,
          status: ticket.status,
        }
      : undefined,
  };
}

/**
 * Gets pending bookings for a guide
 * @param guideId - Guide ID
 * @returns List of pending bookings
 */
export async function getPendingBookings(guideId: string): Promise<Booking[]> {
  return getMyBookings(guideId, { status: BookingStatus.PENDING });
}

/**
 * Gets upcoming bookings for a guide
 * @param guideId - Guide ID
 * @returns List of upcoming bookings
 */
export async function getUpcomingBookings(guideId: string): Promise<Booking[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new BookingManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const myTrips = getMockTripsByGuide(guideId);
  const tripIds = myTrips.map((t) => t.id);

  const bookings = getMockBookings().filter(
    (b) =>
      tripIds.includes(b.tripId) &&
      b.status === BookingStatus.CONFIRMED &&
      new Date(b.tripDate) > new Date()
  );

  return bookings.sort((a, b) => new Date(a.tripDate).getTime() - new Date(b.tripDate).getTime());
}

/**
 * Gets past bookings for a guide
 * @param guideId - Guide ID
 * @returns List of past bookings
 */
export async function getPastBookings(guideId: string): Promise<Booking[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new BookingManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  const myTrips = getMockTripsByGuide(guideId);
  const tripIds = myTrips.map((t) => t.id);

  const bookings = getMockBookings().filter(
    (b) =>
      tripIds.includes(b.tripId) &&
      (b.status === BookingStatus.COMPLETED ||
        (b.status === BookingStatus.CONFIRMED && new Date(b.tripDate) < new Date()))
  );

  return bookings.sort((a, b) => new Date(b.tripDate).getTime() - new Date(a.tripDate).getTime());
}

/**
 * Confirms a pending booking
 * @param guideId - Guide ID
 * @param bookingId - Booking ID
 * @returns Confirmed booking
 */
export async function confirmBooking(guideId: string, bookingId: string): Promise<Booking> {
  const booking = getMockBookingById(bookingId);

  if (!booking) {
    throw new BookingManagementError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  // Verify guide owns this trip
  const trip = getMockTripById(booking.tripId);
  if (!trip || trip.guideId !== guideId) {
    throw new BookingManagementError('Unauthorized: This booking is not for your trip', 'UNAUTHORIZED');
  }

  if (booking.status !== BookingStatus.PENDING) {
    throw new BookingManagementError('Only pending bookings can be confirmed', 'INVALID_STATUS');
  }

  const updatedBooking = updateMockBooking(bookingId, { status: BookingStatus.CONFIRMED });

  if (!updatedBooking) {
    throw new BookingManagementError('Failed to confirm booking', 'CONFIRM_FAILED');
  }

  return updatedBooking;
}

/**
 * Rejects a pending booking
 * @param guideId - Guide ID
 * @param bookingId - Booking ID
 * @param reason - Rejection reason
 * @returns Rejected booking
 */
export async function rejectBooking(
  guideId: string,
  bookingId: string,
  reason: string
): Promise<Booking> {
  const booking = getMockBookingById(bookingId);

  if (!booking) {
    throw new BookingManagementError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  // Verify guide owns this trip
  const trip = getMockTripById(booking.tripId);
  if (!trip || trip.guideId !== guideId) {
    throw new BookingManagementError('Unauthorized: This booking is not for your trip', 'UNAUTHORIZED');
  }

  if (booking.status !== BookingStatus.PENDING) {
    throw new BookingManagementError('Only pending bookings can be rejected', 'INVALID_STATUS');
  }

  const updatedBooking = updateMockBooking(bookingId, {
    status: BookingStatus.CANCELLED,
    cancellationReason: reason,
  });

  if (!updatedBooking) {
    throw new BookingManagementError('Failed to reject booking', 'REJECT_FAILED');
  }

  return updatedBooking;
}

/**
 * Cancels a confirmed booking (by guide)
 * @param guideId - Guide ID
 * @param bookingId - Booking ID
 * @param reason - Cancellation reason
 * @returns Cancellation result
 */
export async function cancelBooking(
  guideId: string,
  bookingId: string,
  reason: string
): Promise<GuideCancellationResult> {
  const booking = getMockBookingById(bookingId);

  if (!booking) {
    throw new BookingManagementError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  // Verify guide owns this trip
  const trip = getMockTripById(booking.tripId);
  if (!trip || trip.guideId !== guideId) {
    throw new BookingManagementError('Unauthorized: This booking is not for your trip', 'UNAUTHORIZED');
  }

  if (booking.status === BookingStatus.CANCELLED) {
    throw new BookingManagementError('Booking is already cancelled', 'ALREADY_CANCELLED');
  }

  if (booking.status === BookingStatus.COMPLETED) {
    throw new BookingManagementError('Cannot cancel a completed booking', 'CANNOT_CANCEL');
  }

  // Guide-initiated cancellations typically result in full refund
  const updatedBooking = updateMockBooking(bookingId, {
    status: BookingStatus.CANCELLED,
    cancellationReason: `Cancelled by guide: ${reason}`,
  });

  if (!updatedBooking) {
    throw new BookingManagementError('Failed to cancel booking', 'CANCEL_FAILED');
  }

  return {
    bookingId,
    status: 'cancelled',
    refundAmount: booking.totalPrice,
    message: 'Booking cancelled. Full refund will be processed.',
  };
}

/**
 * Marks a booking as completed
 * @param guideId - Guide ID
 * @param bookingId - Booking ID
 * @returns Updated booking
 */
export async function markBookingCompleted(guideId: string, bookingId: string): Promise<Booking> {
  const booking = getMockBookingById(bookingId);

  if (!booking) {
    throw new BookingManagementError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  // Verify guide owns this trip
  const trip = getMockTripById(booking.tripId);
  if (!trip || trip.guideId !== guideId) {
    throw new BookingManagementError('Unauthorized: This booking is not for your trip', 'UNAUTHORIZED');
  }

  if (booking.status !== BookingStatus.CONFIRMED) {
    throw new BookingManagementError('Only confirmed bookings can be marked as completed', 'INVALID_STATUS');
  }

  // Check if trip date has passed
  if (new Date(booking.tripDate) > new Date()) {
    throw new BookingManagementError('Cannot mark booking as completed before trip date', 'TOO_EARLY');
  }

  const updatedBooking = updateMockBooking(bookingId, { status: BookingStatus.COMPLETED });

  if (!updatedBooking) {
    throw new BookingManagementError('Failed to mark booking as completed', 'UPDATE_FAILED');
  }

  // Process earnings
  await processBookingEarnings(guideId, booking);

  // Update guide's completed tours count
  const guide = getMockGuideById(guideId);
  if (guide) {
    updateMockGuide(guideId, { completedTours: guide.completedTours + 1 });
  }

  return updatedBooking;
}

/**
 * Processes earnings for a completed booking
 */
async function processBookingEarnings(guideId: string, booking: Booking): Promise<void> {
  const platformFee = (booking.totalPrice * PLATFORM.PLATFORM_FEE_PERCENTAGE) / 100;
  const guideEarning = booking.totalPrice - platformFee;

  // Add earning transaction
  addMockTransaction({
    id: generateId(),
    guideId,
    bookingId: booking.id,
    type: TransactionType.EARNING,
    amount: guideEarning,
    currency: Currency.SAR,
    description: `Earnings from booking ${booking.bookingReference}`,
    status: TransactionStatus.PENDING, // Will become available after hold period
    createdAt: new Date(),
  });

  // Add platform fee transaction
  addMockTransaction({
    id: generateId(),
    guideId,
    bookingId: booking.id,
    type: TransactionType.PLATFORM_FEE,
    amount: -platformFee,
    currency: Currency.SAR,
    description: `Platform fee (${PLATFORM.PLATFORM_FEE_PERCENTAGE}%) for booking ${booking.bookingReference}`,
    status: TransactionStatus.COMPLETED,
    createdAt: new Date(),
  });

  // Update guide earnings
  const earnings = getMockGuideEarnings(guideId);
  if (earnings) {
    updateMockGuideEarnings(guideId, {
      totalEarnings: earnings.totalEarnings + guideEarning,
      pendingEarnings: earnings.pendingEarnings + guideEarning,
    });
  }
}

/**
 * Gets custom booking requests for a guide
 * @param guideId - Guide ID
 * @returns List of custom guide bookings
 */
export async function getCustomBookingRequests(guideId: string): Promise<CustomGuideBooking[]> {
  const guide = getMockGuideById(guideId);
  if (!guide) {
    throw new BookingManagementError('Guide not found', 'GUIDE_NOT_FOUND');
  }

  return getMockCustomGuideBookingsByGuide(guideId);
}

/**
 * Accepts a custom booking request
 * @param guideId - Guide ID
 * @param bookingId - Booking ID
 * @returns Accepted booking
 */
export async function acceptCustomBooking(
  guideId: string,
  bookingId: string
): Promise<CustomGuideBooking> {
  const booking = getMockCustomGuideBookingById(bookingId);

  if (!booking) {
    throw new BookingManagementError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  if (booking.guideId !== guideId) {
    throw new BookingManagementError('Unauthorized: This is not your booking request', 'UNAUTHORIZED');
  }

  if (booking.status !== BookingStatus.PENDING) {
    throw new BookingManagementError('Only pending bookings can be accepted', 'INVALID_STATUS');
  }

  const updatedBooking = updateMockCustomGuideBooking(bookingId, { status: BookingStatus.CONFIRMED });

  if (!updatedBooking) {
    throw new BookingManagementError('Failed to accept booking', 'ACCEPT_FAILED');
  }

  return updatedBooking;
}

/**
 * Rejects a custom booking request
 * @param guideId - Guide ID
 * @param bookingId - Booking ID
 * @param reason - Rejection reason
 * @returns Rejected booking
 */
export async function rejectCustomBooking(
  guideId: string,
  bookingId: string,
  reason: string
): Promise<CustomGuideBooking> {
  const booking = getMockCustomGuideBookingById(bookingId);

  if (!booking) {
    throw new BookingManagementError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  if (booking.guideId !== guideId) {
    throw new BookingManagementError('Unauthorized: This is not your booking request', 'UNAUTHORIZED');
  }

  if (booking.status !== BookingStatus.PENDING) {
    throw new BookingManagementError('Only pending bookings can be rejected', 'INVALID_STATUS');
  }

  // Note: We'd store the rejection reason in a real implementation
  const updatedBooking = updateMockCustomGuideBooking(bookingId, {
    status: BookingStatus.CANCELLED,
  });

  if (!updatedBooking) {
    throw new BookingManagementError('Failed to reject booking', 'REJECT_FAILED');
  }

  return updatedBooking;
}

/**
 * Proposes an alternative time for a custom booking
 * @param guideId - Guide ID
 * @param bookingId - Booking ID
 * @param newTime - Proposed new time
 * @returns Updated booking
 */
export async function proposeAlternativeTime(
  guideId: string,
  bookingId: string,
  newTime: Date
): Promise<CustomGuideBooking> {
  const booking = getMockCustomGuideBookingById(bookingId);

  if (!booking) {
    throw new BookingManagementError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  if (booking.guideId !== guideId) {
    throw new BookingManagementError('Unauthorized: This is not your booking request', 'UNAUTHORIZED');
  }

  if (booking.status !== BookingStatus.PENDING) {
    throw new BookingManagementError('Only pending bookings can be modified', 'INVALID_STATUS');
  }

  const newStartDateTime = new Date(newTime);
  const newEndDateTime = new Date(newTime);
  newEndDateTime.setHours(newEndDateTime.getHours() + booking.hoursBooked);

  // In a real implementation, this would send a notification to the tourist
  // and create a counter-proposal record
  const updatedBooking = updateMockCustomGuideBooking(bookingId, {
    startDateTime: newStartDateTime,
    endDateTime: newEndDateTime,
    // Status remains pending until tourist accepts
  });

  if (!updatedBooking) {
    throw new BookingManagementError('Failed to propose alternative time', 'PROPOSE_FAILED');
  }

  console.log(`[BOOKING] Guide ${guideId} proposed alternative time for booking ${bookingId}`);

  return updatedBooking;
}
