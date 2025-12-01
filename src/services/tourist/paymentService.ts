/**
 * Payment Service
 * Handles payment processing, saved payment methods, and refunds
 */

import { Payment } from '../../models/Payment';
import { PaymentMethod } from '../../models/PaymentMethod';
import { Invoice } from '../../models/Invoice';
import { Ticket } from '../../models/Ticket';
import { PaymentDTO, PaymentMethodDTO, PaymentResult, RefundRequest } from '../../types/dto';
import { PaymentStatus, PaymentMethodType, TicketStatus, NotificationType, BookingStatus, Currency } from '../../types/enums';
import { getMockTouristById, updateMockTourist } from '../../repositories/mockData/tourists';
import { getMockBookingById, updateMockBooking } from '../../repositories/mockData/bookings';
import { getMockTripById } from '../../repositories/mockData/trips';
import {
  addMockPayment,
  getMockPaymentById,
  getMockPaymentByBookingId,
  updateMockPayment,
  addMockInvoice,
  addMockTicket,
  getMockPaymentMethodsByTourist,
  getMockPaymentMethodById,
  addMockPaymentMethod,
  updateMockPaymentMethod,
  deleteMockPaymentMethod,
  addMockNotification,
} from '../../repositories/mockData/stores';
import {
  generateId,
  generateTransactionId,
  generateInvoiceNumber,
  generateTicketNumber,
} from '../../utils/generators';
import { validateCardDetails } from '../shared/validationService';
import { sendInvoiceEmail, sendTicketEmail, sendBookingConfirmationEmail } from '../shared/emailService';
import { generateQRCode } from '../shared/qrCodeService';
import { formatDuration } from '../../utils/formatters';
import { PAYMENT } from '../../config/constants';

/**
 * Custom error class for payment errors
 */
export class PaymentError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'PaymentError';
  }
}

/**
 * Processes a payment for a booking
 * @param bookingId - Booking ID
 * @param paymentData - Payment details
 * @returns Payment result with invoice and ticket
 * @throws PaymentError if payment fails
 */
export async function processPayment(
  bookingId: string,
  paymentData: PaymentDTO
): Promise<PaymentResult> {
  const booking = getMockBookingById(bookingId);
  if (!booking) {
    throw new PaymentError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  if (booking.status !== BookingStatus.PENDING) {
    throw new PaymentError('Booking is not in pending status', 'INVALID_STATUS');
  }

  // Check if already paid
  const existingPayment = getMockPaymentByBookingId(bookingId);
  if (existingPayment && existingPayment.status === PaymentStatus.COMPLETED) {
    throw new PaymentError('Booking is already paid', 'ALREADY_PAID');
  }

  // Validate card details if paying by card
  if (paymentData.method === PaymentMethodType.CARD && paymentData.cardDetails) {
    const cardValidation = validateCardDetails(paymentData.cardDetails);
    if (!cardValidation.isValid) {
      throw new PaymentError(cardValidation.errors.join(', '), 'CARD_VALIDATION_ERROR');
    }
  }

  // Get trip details
  const trip = getMockTripById(booking.tripId);
  if (!trip) {
    throw new PaymentError('Trip not found', 'TRIP_NOT_FOUND');
  }

  // Process payment (mock - in production would call payment gateway)
  const invoiceNumber = generateInvoiceNumber();
  const payment: Payment = {
    id: generateId(),
    bookingId,
    amount: booking.totalPrice,
    currency: booking.currency,
    method: paymentData.method,
    status: PaymentStatus.COMPLETED,
    transactionId: generateTransactionId(),
    paidAt: new Date(),
    invoiceNumber,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  addMockPayment(payment);

  // Update booking status
  updateMockBooking(bookingId, { status: BookingStatus.CONFIRMED });

  // Get tourist/guest name
  let touristName: string;
  let touristEmail: string;
  let touristPhone: string | undefined;

  if (booking.touristId) {
    const tourist = getMockTouristById(booking.touristId);
    if (tourist) {
      touristName = `${tourist.firstName} ${tourist.lastName}`;
      touristEmail = tourist.email;
      touristPhone = tourist.phone;
    } else {
      touristName = 'Guest';
      touristEmail = '';
    }
  } else if (booking.guestInfo) {
    touristName = `${booking.guestInfo.firstName} ${booking.guestInfo.lastName}`;
    touristEmail = booking.guestInfo.email;
    touristPhone = booking.guestInfo.phone;
  } else {
    touristName = 'Guest';
    touristEmail = '';
  }

  // Generate invoice
  const invoice: Invoice = {
    id: generateId(),
    paymentId: payment.id,
    bookingId,
    invoiceNumber,
    touristInfo: {
      name: touristName,
      email: touristEmail,
      phone: touristPhone,
    },
    items: [
      {
        description: `${trip.title} - ${booking.numberOfPeople} person(s)`,
        quantity: booking.numberOfPeople,
        unitPrice: trip.price,
        total: booking.totalPrice,
      },
    ],
    subtotal: booking.totalPrice,
    taxes: 0,
    total: booking.totalPrice,
    currency: booking.currency,
    issuedAt: new Date(),
  };

  addMockInvoice(invoice);

  // Generate ticket
  const ticketNumber = generateTicketNumber();
  const ticket: Ticket = {
    id: generateId(),
    bookingId,
    ticketNumber,
    qrCode: generateQRCode(ticketNumber, bookingId),
    touristName,
    tripDetails: {
      tripId: trip.id,
      title: trip.title,
      destination: trip.destination,
      duration: formatDuration(trip.durationHours, trip.durationDays),
    },
    tripDate: booking.tripDate,
    meetingPoint: {
      name: trip.meetingPoint.name,
      address: trip.meetingPoint.address,
      time: trip.itinerary[0]?.time || '08:00',
    },
    status: TicketStatus.VALID,
    issuedAt: new Date(),
  };

  addMockTicket(ticket);

  // Send emails if we have an email address
  if (touristEmail) {
    await sendBookingConfirmationEmail(
      touristEmail,
      touristName,
      booking.bookingReference,
      trip.title,
      booking.tripDate
    );
    await sendTicketEmail(touristEmail, touristName, ticketNumber, trip.title);
    await sendInvoiceEmail(touristEmail, touristName, invoiceNumber);
  }

  // Add notification for registered tourist
  if (booking.touristId) {
    addMockNotification({
      id: generateId(),
      userId: booking.touristId,
      type: NotificationType.PAYMENT_RECEIVED,
      title: 'Payment Successful',
      message: `Your payment of SAR ${booking.totalPrice.toFixed(2)} has been received. Invoice ${invoiceNumber} is ready.`,
      data: { paymentId: payment.id, invoiceNumber, ticketNumber },
      isRead: false,
      createdAt: new Date(),
    });

    addMockNotification({
      id: generateId(),
      userId: booking.touristId,
      type: NotificationType.BOOKING_CONFIRMED,
      title: 'Booking Confirmed',
      message: `Your booking for ${trip.title} has been confirmed!`,
      data: { bookingId, tripId: trip.id },
      isRead: false,
      createdAt: new Date(),
    });
  }

  return {
    paymentId: payment.id,
    status: payment.status,
    transactionId: payment.transactionId!,
    invoice: {
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
    },
    ticket: {
      id: ticket.id,
      ticketNumber: ticket.ticketNumber,
      qrCode: ticket.qrCode,
    },
  };
}

// ============ Saved Payment Methods (Registered Only) ============

/**
 * Adds a new payment method
 * @param touristId - Tourist ID
 * @param data - Payment method data
 * @returns Created payment method
 * @throws PaymentError if creation fails
 */
export async function addPaymentMethod(
  touristId: string,
  data: PaymentMethodDTO
): Promise<PaymentMethod> {
  const tourist = getMockTouristById(touristId);
  if (!tourist) {
    throw new PaymentError('Tourist not found', 'TOURIST_NOT_FOUND');
  }

  // Validate card
  const validation = validateCardDetails({
    cardNumber: data.cardNumber,
    expiryMonth: data.expiryMonth,
    expiryYear: data.expiryYear,
    cvv: '000', // CVV not stored
    cardholderName: data.cardholderName,
  });
  if (!validation.isValid) {
    throw new PaymentError(validation.errors.join(', '), 'CARD_VALIDATION_ERROR');
  }

  // If this is set as default, unset other defaults
  if (data.isDefault) {
    const existingMethods = getMockPaymentMethodsByTourist(touristId);
    for (const method of existingMethods) {
      if (method.isDefault) {
        updateMockPaymentMethod(method.id, { isDefault: false });
      }
    }
  }

  // Create payment method
  const paymentMethod: PaymentMethod = {
    id: generateId(),
    touristId,
    type: data.type,
    lastFourDigits: data.cardNumber.slice(-4),
    expiryDate: `${data.expiryMonth}/${data.expiryYear.slice(-2)}`,
    isDefault: data.isDefault || false,
    cardholderName: data.cardholderName,
    createdAt: new Date(),
  };

  addMockPaymentMethod(paymentMethod);

  return paymentMethod;
}

/**
 * Gets all saved payment methods for a tourist
 * @param touristId - Tourist ID
 * @returns List of payment methods
 */
export async function getPaymentMethods(touristId: string): Promise<PaymentMethod[]> {
  return getMockPaymentMethodsByTourist(touristId);
}

/**
 * Removes a payment method
 * @param touristId - Tourist ID
 * @param paymentMethodId - Payment method ID
 * @throws PaymentError if removal fails
 */
export async function removePaymentMethod(
  touristId: string,
  paymentMethodId: string
): Promise<void> {
  const paymentMethod = getMockPaymentMethodById(paymentMethodId);
  if (!paymentMethod) {
    throw new PaymentError('Payment method not found', 'NOT_FOUND');
  }

  if (paymentMethod.touristId !== touristId) {
    throw new PaymentError('Unauthorized access to payment method', 'UNAUTHORIZED');
  }

  const deleted = deleteMockPaymentMethod(paymentMethodId);
  if (!deleted) {
    throw new PaymentError('Failed to delete payment method', 'DELETE_FAILED');
  }
}

/**
 * Sets a payment method as default
 * @param touristId - Tourist ID
 * @param paymentMethodId - Payment method ID
 * @throws PaymentError if update fails
 */
export async function setDefaultPaymentMethod(
  touristId: string,
  paymentMethodId: string
): Promise<void> {
  const paymentMethod = getMockPaymentMethodById(paymentMethodId);
  if (!paymentMethod) {
    throw new PaymentError('Payment method not found', 'NOT_FOUND');
  }

  if (paymentMethod.touristId !== touristId) {
    throw new PaymentError('Unauthorized access to payment method', 'UNAUTHORIZED');
  }

  // Unset all other defaults
  const existingMethods = getMockPaymentMethodsByTourist(touristId);
  for (const method of existingMethods) {
    if (method.isDefault && method.id !== paymentMethodId) {
      updateMockPaymentMethod(method.id, { isDefault: false });
    }
  }

  // Set this one as default
  updateMockPaymentMethod(paymentMethodId, { isDefault: true });
}

/**
 * Pays for a booking using a saved payment method
 * @param touristId - Tourist ID
 * @param bookingId - Booking ID
 * @param paymentMethodId - Payment method ID
 * @returns Payment result
 * @throws PaymentError if payment fails
 */
export async function payWithSavedMethod(
  touristId: string,
  bookingId: string,
  paymentMethodId: string
): Promise<PaymentResult> {
  const paymentMethod = getMockPaymentMethodById(paymentMethodId);
  if (!paymentMethod) {
    throw new PaymentError('Payment method not found', 'PAYMENT_METHOD_NOT_FOUND');
  }

  if (paymentMethod.touristId !== touristId) {
    throw new PaymentError('Unauthorized access to payment method', 'UNAUTHORIZED');
  }

  const booking = getMockBookingById(bookingId);
  if (!booking) {
    throw new PaymentError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  if (booking.touristId !== touristId) {
    throw new PaymentError('Unauthorized access to booking', 'UNAUTHORIZED');
  }

  // Process payment using the saved method type
  return processPayment(bookingId, {
    method: paymentMethod.type,
  });
}

// ============ Refunds ============

/**
 * Requests a refund for a booking
 * @param bookingId - Booking ID
 * @param reason - Refund reason
 * @returns Refund request details
 * @throws PaymentError if refund request fails
 */
export async function requestRefund(bookingId: string, reason: string): Promise<RefundRequest> {
  const payment = getMockPaymentByBookingId(bookingId);
  if (!payment) {
    throw new PaymentError('No payment found for this booking', 'PAYMENT_NOT_FOUND');
  }

  if (payment.status === PaymentStatus.REFUNDED) {
    throw new PaymentError('Payment has already been refunded', 'ALREADY_REFUNDED');
  }

  if (payment.status !== PaymentStatus.COMPLETED) {
    throw new PaymentError('Cannot refund a payment that is not completed', 'INVALID_STATUS');
  }

  // Create refund request (in production, this would be tracked in a separate table)
  const refundRequest: RefundRequest = {
    id: generateId(),
    bookingId,
    amount: payment.amount,
    reason,
    status: 'PENDING',
    requestedAt: new Date(),
  };

  return refundRequest;
}

/**
 * Gets the status of a refund
 * @param refundId - Refund request ID
 * @returns Refund status
 */
export async function getRefundStatus(refundId: string): Promise<{ status: string; message: string }> {
  // Mock implementation - in production, would look up the refund request
  return {
    status: 'PENDING',
    message: `Refund request ${refundId} is being processed. Expected completion within ${PAYMENT.REFUND_PROCESSING_DAYS} business days.`,
  };
}
