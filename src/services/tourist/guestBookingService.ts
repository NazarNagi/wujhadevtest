/**
 * Guest Booking Service
 * Handles booking operations for non-registered users (guests)
 */

import { Booking, BookingDetails } from '../../models/Booking';
import { Payment } from '../../models/Payment';
import { Invoice } from '../../models/Invoice';
import { Ticket } from '../../models/Ticket';
import { CreateGuestBookingDTO, PaymentDTO, PaymentIntent, PaymentResult } from '../../types/dto';
import { BookingStatus, BookingType, PaymentStatus, PaymentMethodType, TicketStatus, Currency } from '../../types/enums';
import { getMockTripById } from '../../repositories/mockData/trips';
import { getMockGuideById } from '../../repositories/mockData/guides';
import {
  addMockBooking,
  getMockBookingById,
  getMockBookingByReference,
  updateMockBooking,
} from '../../repositories/mockData/bookings';
import {
  addMockPayment,
  getMockPaymentByBookingId,
  addMockInvoice,
  addMockTicket,
  getMockTicketByBookingId,
  getMockInvoiceByPaymentId,
} from '../../repositories/mockData/stores';
import {
  generateId,
  generateBookingReference,
  generateTransactionId,
  generateInvoiceNumber,
  generateTicketNumber,
} from '../../utils/generators';
import { validateBooking, validateGuestInfo, validateCardDetails } from '../shared/validationService';
import { sendBookingConfirmationEmail, sendTicketEmail, sendInvoiceEmail } from '../shared/emailService';
import { generateQRCode } from '../shared/qrCodeService';
import { PAYMENT } from '../../config/constants';
import { formatDuration } from '../../utils/formatters';

/**
 * Custom error class for guest booking errors
 */
export class GuestBookingError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'GuestBookingError';
  }
}

/**
 * Creates a guest booking (no account required)
 * @param data - Guest booking data
 * @returns Booking and payment intent
 * @throws GuestBookingError if booking fails
 */
export async function createGuestBooking(data: CreateGuestBookingDTO): Promise<{
  booking: Booking;
  paymentIntent: PaymentIntent;
}> {
  // Validate guest info
  const guestValidation = validateGuestInfo(data.guestInfo);
  if (!guestValidation.isValid) {
    throw new GuestBookingError(guestValidation.errors.join(', '), 'VALIDATION_ERROR');
  }

  // Get trip
  const trip = getMockTripById(data.tripId);
  if (!trip) {
    throw new GuestBookingError('Trip not found', 'TRIP_NOT_FOUND');
  }

  // Validate booking
  const bookingValidation = validateBooking({
    numberOfPeople: data.numberOfPeople,
    tripDate: new Date(data.tripDate),
    tripMaxParticipants: trip.maxParticipants,
    tripCurrentParticipants: trip.currentParticipants,
  });
  if (!bookingValidation.isValid) {
    throw new GuestBookingError(bookingValidation.errors.join(', '), 'VALIDATION_ERROR');
  }

  // Check if the trip date is available
  const tripDateStr = new Date(data.tripDate).toDateString();
  const isDateAvailable = trip.startDates.some(
    (date) => new Date(date).toDateString() === tripDateStr
  );
  if (!isDateAvailable) {
    throw new GuestBookingError('Selected date is not available for this trip', 'DATE_NOT_AVAILABLE');
  }

  // Calculate total price
  const totalPrice = trip.price * data.numberOfPeople;

  // Create booking
  const booking: Booking = {
    id: generateId(),
    bookingReference: generateBookingReference(),
    tripId: data.tripId,
    guideId: trip.guideId,
    guestInfo: data.guestInfo,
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

  // Create payment intent
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + PAYMENT.INTENT_EXPIRY_MINUTES);

  const paymentIntent: PaymentIntent = {
    bookingId: booking.id,
    amount: totalPrice,
    currency: trip.currency,
    clientSecret: `pi_${generateId()}_secret`,
    expiresAt,
  };

  return { booking, paymentIntent };
}

/**
 * Processes payment for a guest booking
 * @param bookingId - Booking ID
 * @param paymentData - Payment details
 * @returns Payment result with invoice and ticket
 * @throws GuestBookingError if payment fails
 */
export async function processGuestPayment(
  bookingId: string,
  paymentData: PaymentDTO
): Promise<PaymentResult> {
  // Get booking
  const booking = getMockBookingById(bookingId);
  if (!booking) {
    throw new GuestBookingError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  if (booking.status !== BookingStatus.PENDING) {
    throw new GuestBookingError('Booking is not in pending status', 'INVALID_STATUS');
  }

  // Validate card details if paying by card
  if (paymentData.method === PaymentMethodType.CARD && paymentData.cardDetails) {
    const cardValidation = validateCardDetails(paymentData.cardDetails);
    if (!cardValidation.isValid) {
      throw new GuestBookingError(cardValidation.errors.join(', '), 'CARD_VALIDATION_ERROR');
    }
  }

  // Get trip for details
  const trip = getMockTripById(booking.tripId);
  if (!trip) {
    throw new GuestBookingError('Trip not found', 'TRIP_NOT_FOUND');
  }

  // Process payment (mock)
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

  // Generate invoice
  const guestName = `${booking.guestInfo!.firstName} ${booking.guestInfo!.lastName}`;
  const invoice: Invoice = {
    id: generateId(),
    paymentId: payment.id,
    bookingId,
    invoiceNumber,
    touristInfo: {
      name: guestName,
      email: booking.guestInfo!.email,
      phone: booking.guestInfo!.phone,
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
    touristName: guestName,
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

  // Send confirmation emails
  await sendBookingConfirmationEmail(
    booking.guestInfo!.email,
    guestName,
    booking.bookingReference,
    trip.title,
    booking.tripDate
  );

  await sendTicketEmail(booking.guestInfo!.email, guestName, ticketNumber, trip.title);
  await sendInvoiceEmail(booking.guestInfo!.email, guestName, invoiceNumber);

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

/**
 * Gets booking details by reference and email (for guests)
 * @param bookingReference - Booking reference number
 * @param email - Guest email
 * @returns Booking details
 * @throws GuestBookingError if not found or email doesn't match
 */
export async function getBookingByReference(
  bookingReference: string,
  email: string
): Promise<BookingDetails> {
  const booking = getMockBookingByReference(bookingReference);

  if (!booking) {
    throw new GuestBookingError('Booking not found', 'NOT_FOUND');
  }

  // Verify email matches
  if (booking.guestInfo && booking.guestInfo.email.toLowerCase() !== email.toLowerCase()) {
    throw new GuestBookingError('Email does not match booking', 'EMAIL_MISMATCH');
  }

  // Get trip details
  const trip = getMockTripById(booking.tripId);
  if (!trip) {
    throw new GuestBookingError('Trip not found', 'TRIP_NOT_FOUND');
  }

  // Get guide details if applicable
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
