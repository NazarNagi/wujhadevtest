/**
 * Invoice Service
 * Handles invoice generation, retrieval, and delivery
 */

import { Invoice } from '../../models/Invoice';
import {
  getMockInvoiceById,
  getMockInvoiceByNumber,
  getMockInvoiceByPaymentId,
  addMockInvoice,
} from '../../repositories/mockData/stores';
import { getMockPaymentById, getMockPaymentByBookingId } from '../../repositories/mockData/stores';
import { getMockBookingById } from '../../repositories/mockData/bookings';
import { getMockTripById } from '../../repositories/mockData/trips';
import { getMockTouristById } from '../../repositories/mockData/tourists';
import { generateId, generateInvoiceNumber } from '../../utils/generators';
import { generateInvoicePDF } from '../shared/pdfService';
import { sendInvoiceEmail } from '../shared/emailService';
import { Currency } from '../../types/enums';

/**
 * Custom error class for invoice errors
 */
export class InvoiceError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'InvoiceError';
  }
}

/**
 * Generates an invoice for a payment
 * @param paymentId - Payment ID
 * @returns Generated invoice
 * @throws InvoiceError if generation fails
 */
export async function generateInvoice(paymentId: string): Promise<Invoice> {
  // Check if invoice already exists
  const existingInvoice = getMockInvoiceByPaymentId(paymentId);
  if (existingInvoice) {
    return existingInvoice;
  }

  // Get payment
  const payment = getMockPaymentById(paymentId);
  if (!payment) {
    throw new InvoiceError('Payment not found', 'PAYMENT_NOT_FOUND');
  }

  // Get booking
  const booking = getMockBookingById(payment.bookingId);
  if (!booking) {
    throw new InvoiceError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  // Get trip
  const trip = getMockTripById(booking.tripId);
  if (!trip) {
    throw new InvoiceError('Trip not found', 'TRIP_NOT_FOUND');
  }

  // Get tourist/guest info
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

  // Create invoice
  const invoice: Invoice = {
    id: generateId(),
    paymentId,
    bookingId: booking.id,
    invoiceNumber: payment.invoiceNumber || generateInvoiceNumber(),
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

  return invoice;
}

/**
 * Gets an invoice by its number
 * @param invoiceNumber - Invoice number
 * @returns Invoice
 * @throws InvoiceError if not found
 */
export async function getInvoice(invoiceNumber: string): Promise<Invoice> {
  const invoice = getMockInvoiceByNumber(invoiceNumber);
  if (!invoice) {
    throw new InvoiceError('Invoice not found', 'NOT_FOUND');
  }
  return invoice;
}

/**
 * Gets an invoice by booking ID
 * @param bookingId - Booking ID
 * @returns Invoice or null if not found
 */
export async function getInvoiceByBooking(bookingId: string): Promise<Invoice | null> {
  const payment = getMockPaymentByBookingId(bookingId);
  if (!payment) {
    return null;
  }
  return getMockInvoiceByPaymentId(payment.id) || null;
}

/**
 * Downloads an invoice as PDF
 * @param invoiceNumber - Invoice number
 * @returns PDF buffer
 * @throws InvoiceError if not found or generation fails
 */
export async function downloadInvoicePDF(invoiceNumber: string): Promise<Buffer> {
  const invoice = getMockInvoiceByNumber(invoiceNumber);
  if (!invoice) {
    throw new InvoiceError('Invoice not found', 'NOT_FOUND');
  }

  return generateInvoicePDF(invoice);
}

/**
 * Emails an invoice to a specified email address
 * @param invoiceNumber - Invoice number
 * @param email - Email address to send to
 * @throws InvoiceError if not found or send fails
 */
export async function emailInvoice(invoiceNumber: string, email: string): Promise<void> {
  const invoice = getMockInvoiceByNumber(invoiceNumber);
  if (!invoice) {
    throw new InvoiceError('Invoice not found', 'NOT_FOUND');
  }

  const pdfBuffer = await generateInvoicePDF(invoice);
  await sendInvoiceEmail(email, invoice.touristInfo.name, invoiceNumber, pdfBuffer);
}

/**
 * Gets all invoices for a tourist
 * @param touristId - Tourist ID
 * @returns List of invoices
 */
export async function getMyInvoices(touristId: string): Promise<Invoice[]> {
  // In a real implementation, we would have a direct query
  // For mock, we need to go through bookings -> payments -> invoices
  const { getMockBookingsByTourist } = await import('../../repositories/mockData/bookings');
  const bookings = getMockBookingsByTourist(touristId);
  
  const invoices: Invoice[] = [];
  for (const booking of bookings) {
    const payment = getMockPaymentByBookingId(booking.id);
    if (payment) {
      const invoice = getMockInvoiceByPaymentId(payment.id);
      if (invoice) {
        invoices.push(invoice);
      }
    }
  }

  // Sort by issue date (most recent first)
  invoices.sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime());

  return invoices;
}
