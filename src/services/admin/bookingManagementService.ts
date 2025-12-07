/**
 * Booking Management Service
 * Handles admin operations for managing bookings
 */

import { Booking } from '../../models/Booking';
import {
  AdminBookingListItem,
  AdminBookingDetails,
  AdminBookingCancellationResult,
  AdminCancellationData,
  RefundResult,
  RefundData,
  BookingStats,
  BookingManagementFilters,
} from '../../types/dto/admin/bookingManagement';
import { PaginatedResult } from '../../types/dto';
import {
  getMockBookings,
  getMockBookingById,
  updateMockBooking,
} from '../../repositories/mockData/bookings';
import { getMockTripById } from '../../repositories/mockData/trips';
import { getMockGuideById } from '../../repositories/mockData/guides';
import { getMockTouristById } from '../../repositories/mockData/tourists';
import { adminRepository } from '../../db/repositories';
import { getMockPaymentByBookingId, updateMockPayment } from '../../repositories/mockData/stores';
import { addMockAuditLog } from '../../repositories/mockData/auditLogs';
import { addMockNotification } from '../../repositories/mockData/stores';
import { NotificationType, BookingStatus, PaymentStatus } from '../../types/enums';
import { generateId } from '../../utils/generators';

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
 * Verify admin exists and is active
 */
async function verifyAdmin(adminId: string): Promise<void> {
  const admin = await adminRepository.findById(adminId);
  if (!admin) {
    throw new BookingManagementError('Admin not found', 'ADMIN_NOT_FOUND');
  }
  if (!admin.isActive) {
    throw new BookingManagementError('Admin account is deactivated', 'ADMIN_INACTIVE');
  }
}

/**
 * Get tourist name from booking
 */
function getTouristName(booking: Booking): string {
  if (booking.touristId) {
    const tourist = getMockTouristById(booking.touristId);
    if (tourist) {
      return `${tourist.firstName} ${tourist.lastName}`;
    }
  }
  if (booking.guestInfo) {
    return `${booking.guestInfo.firstName} ${booking.guestInfo.lastName}`;
  }
  return 'Unknown';
}

/**
 * Get tourist contact info from booking
 */
function getTouristContact(booking: Booking): { email: string; phone: string } {
  if (booking.touristId) {
    const tourist = getMockTouristById(booking.touristId);
    if (tourist) {
      return { email: tourist.email, phone: tourist.phone };
    }
  }
  if (booking.guestInfo) {
    return { email: booking.guestInfo.email, phone: booking.guestInfo.phone };
  }
  return { email: 'unknown@example.com', phone: 'unknown' };
}

/**
 * Map booking to list item format
 */
function mapBookingToListItem(booking: Booking): AdminBookingListItem {
  const trip = getMockTripById(booking.tripId);
  const guide = booking.guideId ? getMockGuideById(booking.guideId) : null;
  const payment = getMockPaymentByBookingId(booking.id);

  return {
    id: booking.id,
    bookingReference: booking.bookingReference,
    tripId: booking.tripId,
    tripTitle: trip?.title || 'Unknown Trip',
    guideId: booking.guideId,
    guideName: guide ? `${guide.firstName} ${guide.lastName}` : undefined,
    touristId: booking.touristId,
    touristName: getTouristName(booking),
    bookingType: booking.bookingType,
    numberOfPeople: booking.numberOfPeople,
    totalPrice: booking.totalPrice,
    currency: booking.currency,
    status: booking.status,
    tripDate: booking.tripDate,
    bookingDate: booking.bookingDate,
    paymentStatus: payment?.status,
  };
}

/**
 * Map booking to detailed format
 */
function mapBookingToDetails(booking: Booking): AdminBookingDetails {
  const base = mapBookingToListItem(booking);
  const contact = getTouristContact(booking);

  return {
    ...base,
    touristEmail: contact.email,
    touristPhone: contact.phone,
    specialRequests: booking.specialRequests,
    cancellationReason: booking.cancellationReason,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
  };
}

/**
 * Get all bookings with optional filters
 * @param adminId - Admin ID performing the request
 * @param filters - Optional filters
 * @returns Paginated list of bookings
 */
export async function getAllBookings(
  adminId: string,
  filters?: BookingManagementFilters
): Promise<PaginatedResult<AdminBookingListItem>> {
  await verifyAdmin(adminId);

  let bookings = getMockBookings();

  // Apply filters
  if (filters?.status) {
    bookings = bookings.filter((b) => b.status === filters.status);
  }

  if (filters?.bookingType) {
    bookings = bookings.filter((b) => b.bookingType === filters.bookingType);
  }

  if (filters?.guideId) {
    bookings = bookings.filter((b) => b.guideId === filters.guideId);
  }

  if (filters?.touristId) {
    bookings = bookings.filter((b) => b.touristId === filters.touristId);
  }

  if (filters?.tripId) {
    bookings = bookings.filter((b) => b.tripId === filters.tripId);
  }

  if (filters?.fromDate) {
    bookings = bookings.filter((b) => b.bookingDate >= filters.fromDate!);
  }

  if (filters?.toDate) {
    bookings = bookings.filter((b) => b.bookingDate <= filters.toDate!);
  }

  if (filters?.search) {
    const search = filters.search.toLowerCase();
    bookings = bookings.filter((b) => {
      const touristName = getTouristName(b).toLowerCase();
      return (
        b.bookingReference.toLowerCase().includes(search) ||
        touristName.includes(search)
      );
    });
  }

  // Map to list items
  let items = bookings.map(mapBookingToListItem);

  // Sort
  const sortBy = filters?.sortBy || 'bookingDate';
  const order = filters?.order || 'desc';

  items.sort((a, b) => {
    let comparison = 0;
    if (sortBy === 'bookingDate') {
      comparison = a.bookingDate.getTime() - b.bookingDate.getTime();
    } else if (sortBy === 'tripDate') {
      comparison = a.tripDate.getTime() - b.tripDate.getTime();
    } else if (sortBy === 'totalPrice') {
      comparison = a.totalPrice - b.totalPrice;
    } else if (sortBy === 'status') {
      comparison = a.status.localeCompare(b.status);
    }
    return order === 'asc' ? comparison : -comparison;
  });

  // Pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || 20;
  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paginatedItems = items.slice(start, start + limit);

  return {
    data: paginatedItems,
    total,
    page,
    limit,
    totalPages,
  };
}

/**
 * Get detailed booking information
 * @param adminId - Admin ID performing the request
 * @param bookingId - Booking ID to get details for
 * @returns Booking details
 */
export async function getAdminBookingDetails(
  adminId: string,
  bookingId: string
): Promise<AdminBookingDetails> {
  await verifyAdmin(adminId);

  const booking = getMockBookingById(bookingId);
  if (!booking) {
    throw new BookingManagementError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  return mapBookingToDetails(booking);
}

/**
 * Cancel a booking by admin
 * @param adminId - Admin ID performing the action
 * @param bookingId - Booking ID to cancel
 * @param data - Cancellation data
 * @returns Cancellation result
 */
export async function cancelBookingByAdmin(
  adminId: string,
  bookingId: string,
  data: AdminCancellationData
): Promise<AdminBookingCancellationResult> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  if (!data.reason || data.reason.trim().length === 0) {
    throw new BookingManagementError('Cancellation reason is required', 'REASON_REQUIRED');
  }

  const booking = getMockBookingById(bookingId);
  if (!booking) {
    throw new BookingManagementError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  if (booking.status === BookingStatus.CANCELLED) {
    throw new BookingManagementError('Booking is already cancelled', 'ALREADY_CANCELLED');
  }

  if (booking.status === BookingStatus.COMPLETED) {
    throw new BookingManagementError('Cannot cancel a completed booking', 'BOOKING_COMPLETED');
  }

  const now = new Date();
  const previousStatus = booking.status;

  const updatedBooking = updateMockBooking(bookingId, {
    status: BookingStatus.CANCELLED,
    cancellationReason: `[Admin] ${data.reason}`,
  });

  if (!updatedBooking) {
    throw new BookingManagementError('Failed to update booking', 'UPDATE_FAILED');
  }

  // Process refund if requested
  let refundAmount: number | undefined;
  if (data.processRefund) {
    const payment = getMockPaymentByBookingId(bookingId);
    if (payment && payment.status === PaymentStatus.COMPLETED) {
      const percentage = data.refundPercentage || 100;
      refundAmount = (booking.totalPrice * percentage) / 100;

      updateMockPayment(payment.id, {
        status: PaymentStatus.REFUNDED,
        refundedAt: now,
      });
    }
  }

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'cancel_booking',
    targetType: 'booking',
    targetId: bookingId,
    previousValue: { status: previousStatus },
    newValue: {
      status: BookingStatus.CANCELLED,
      cancellationReason: data.reason,
      refundAmount,
    },
    reason: data.reason,
  });

  // Send notification to tourist
  const userId = booking.touristId || booking.guestInfo?.email || '';
  if (userId) {
    addMockNotification({
      id: generateId(),
      userId,
      type: NotificationType.BOOKING_CANCELLED_BY_ADMIN,
      title: 'Booking Cancelled',
      message: `Your booking ${booking.bookingReference} has been cancelled by admin. Reason: ${data.reason}`,
      data: { bookingId, reason: data.reason, refundAmount },
      isRead: false,
      createdAt: now,
    });
  }

  // Send notification to guide
  if (booking.guideId) {
    addMockNotification({
      id: generateId(),
      userId: booking.guideId,
      type: NotificationType.BOOKING_CANCELLED,
      title: 'Booking Cancelled by Admin',
      message: `Booking ${booking.bookingReference} has been cancelled by admin.`,
      data: { bookingId },
      isRead: false,
      createdAt: now,
    });
  }

  console.log(`[ADMIN] Booking ${bookingId} cancelled by admin ${adminId}`);

  return {
    booking: mapBookingToDetails(updatedBooking),
    refundInitiated: data.processRefund && refundAmount !== undefined,
    refundAmount,
    cancelledAt: now,
  };
}

/**
 * Process a refund for a booking
 * @param adminId - Admin ID performing the action
 * @param bookingId - Booking ID to refund
 * @param data - Refund data
 * @returns Refund result
 */
export async function processRefund(
  adminId: string,
  bookingId: string,
  data: RefundData
): Promise<RefundResult> {
  await verifyAdmin(adminId);
  const admin = await adminRepository.findById(adminId);

  const booking = getMockBookingById(bookingId);
  if (!booking) {
    throw new BookingManagementError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  const payment = getMockPaymentByBookingId(bookingId);
  if (!payment) {
    throw new BookingManagementError('No payment found for this booking', 'PAYMENT_NOT_FOUND');
  }

  if (payment.status === PaymentStatus.REFUNDED) {
    throw new BookingManagementError('Payment has already been refunded', 'ALREADY_REFUNDED');
  }

  if (payment.status !== PaymentStatus.COMPLETED) {
    throw new BookingManagementError('Payment must be completed before refund', 'INVALID_PAYMENT_STATUS');
  }

  if (data.amount <= 0) {
    throw new BookingManagementError('Refund amount must be positive', 'INVALID_AMOUNT');
  }

  if (data.amount > booking.totalPrice) {
    throw new BookingManagementError('Refund amount cannot exceed original amount', 'AMOUNT_EXCEEDS_ORIGINAL');
  }

  const now = new Date();
  const refundPercentage = (data.amount / booking.totalPrice) * 100;

  // Update payment status
  updateMockPayment(payment.id, {
    status: PaymentStatus.REFUNDED,
    refundedAt: now,
  });

  // Create audit log
  addMockAuditLog({
    adminId,
    adminEmail: admin.email,
    action: 'process_refund',
    targetType: 'booking',
    targetId: bookingId,
    previousValue: { paymentStatus: payment.status },
    newValue: {
      paymentStatus: PaymentStatus.REFUNDED,
      refundAmount: data.amount,
    },
    reason: data.notes,
  });

  // Send notification to tourist
  const userId = booking.touristId || booking.guestInfo?.email || '';
  if (userId) {
    addMockNotification({
      id: generateId(),
      userId,
      type: NotificationType.REFUND_PROCESSED,
      title: 'Refund Processed',
      message: `A refund of ${booking.currency} ${data.amount} has been processed for booking ${booking.bookingReference}.`,
      data: { bookingId, refundAmount: data.amount },
      isRead: false,
      createdAt: now,
    });
  }

  console.log(`[ADMIN] Refund of ${data.amount} processed for booking ${bookingId} by admin ${adminId}`);

  return {
    bookingId,
    originalAmount: booking.totalPrice,
    refundAmount: data.amount,
    refundPercentage,
    status: 'processed',
    processedAt: now,
    processedBy: adminId,
    notes: data.notes,
  };
}

/**
 * Get booking statistics
 * @param adminId - Admin ID performing the request
 * @returns Booking statistics
 */
export async function getBookingStats(adminId: string): Promise<BookingStats> {
  await verifyAdmin(adminId);

  const bookings = getMockBookings();
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const total = bookings.length;
  const pending = bookings.filter((b) => b.status === BookingStatus.PENDING).length;
  const confirmed = bookings.filter((b) => b.status === BookingStatus.CONFIRMED).length;
  const completed = bookings.filter((b) => b.status === BookingStatus.COMPLETED).length;
  const cancelled = bookings.filter((b) => b.status === BookingStatus.CANCELLED).length;

  const today = bookings.filter((b) => b.bookingDate >= todayStart).length;
  const thisWeek = bookings.filter((b) => b.bookingDate >= weekAgo).length;
  const thisMonth = bookings.filter((b) => b.bookingDate >= monthAgo).length;

  // Calculate revenue
  const totalRevenue = bookings
    .filter((b) => b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED)
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const revenueThisMonth = bookings
    .filter(
      (b) =>
        (b.status === BookingStatus.COMPLETED || b.status === BookingStatus.CONFIRMED) &&
        b.bookingDate >= monthAgo
    )
    .reduce((sum, b) => sum + b.totalPrice, 0);

  // Count admin cancelled (those with [Admin] in cancellation reason)
  const adminCancelled = bookings.filter(
    (b) => b.status === BookingStatus.CANCELLED && b.cancellationReason?.startsWith('[Admin]')
  ).length;

  // Count refunds (simplified - checking for refunded payments)
  let totalRefunds = 0;
  for (const booking of bookings) {
    const payment = getMockPaymentByBookingId(booking.id);
    if (payment && payment.status === PaymentStatus.REFUNDED) {
      totalRefunds++;
    }
  }

  return {
    total,
    pending,
    confirmed,
    completed,
    cancelled,
    today,
    thisWeek,
    thisMonth,
    totalRevenue,
    revenueThisMonth,
    adminCancelled,
    totalRefunds,
  };
}
