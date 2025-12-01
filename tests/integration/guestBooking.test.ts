/**
 * Guest Booking Flow Integration Test
 * Tests: Guest books without account → gets reference code → looks up booking → gets ticket/invoice → cancels if eligible
 */

import { resetMockBookings, getMockBookingByReference, getMockBookingById, addMockBooking } from '../../src/repositories/mockData/bookings';
import { resetAllMockStores, addMockPayment, addMockTicket, addMockInvoice } from '../../src/repositories/mockData/stores';
import { 
  lookupBooking, 
  getTicketByLookup, 
  getInvoiceByLookup,
  downloadTicketByLookup,
  downloadInvoiceByLookup,
  canCancelBookingByLookup,
  cancelBookingByLookup,
  BookingLookupError
} from '../../src/services/tourist/bookingLookupService';
import { BookingStatus, BookingType, Currency, PaymentStatus, TicketStatus, PaymentMethodType } from '../../src/types/enums';
import { Booking } from '../../src/models/Booking';
import { generateId, generateBookingReference } from '../../src/utils/generators';

describe('Guest Booking Flow Integration Test', () => {
  const testGuestEmail = 'test.guest@example.com';
  const testGuestBookingReference = 'WJ-2024-TSTGST';
  let testBooking: Booking;

  beforeEach(() => {
    resetMockBookings();
    resetAllMockStores();

    // Create a test guest booking with a future trip date
    const futureTripDate = new Date();
    futureTripDate.setDate(futureTripDate.getDate() + 30); // 30 days from now

    testBooking = {
      id: 'test-guest-booking',
      bookingReference: testGuestBookingReference,
      tripId: 'trip-001',
      guideId: 'guide-001',
      guestInfo: {
        firstName: 'Test',
        lastName: 'Guest',
        email: testGuestEmail,
        phone: '+966501234567',
      },
      bookingType: BookingType.TRIP,
      numberOfPeople: 2,
      totalPrice: 1700,
      currency: Currency.SAR,
      status: BookingStatus.CONFIRMED,
      bookingDate: new Date(),
      tripDate: futureTripDate,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    addMockBooking(testBooking);

    // Add payment for the booking
    addMockPayment({
      id: 'test-payment',
      bookingId: testBooking.id,
      amount: testBooking.totalPrice,
      currency: testBooking.currency,
      method: PaymentMethodType.CARD,
      status: PaymentStatus.COMPLETED,
      transactionId: 'TXN-TEST123',
      paidAt: new Date(),
      invoiceNumber: 'INV-TEST-001',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Add ticket for the booking
    addMockTicket({
      id: 'test-ticket',
      bookingId: testBooking.id,
      ticketNumber: 'TKT-TEST-001',
      qrCode: 'data:image/png;base64,TEST_QR_CODE',
      touristName: 'Test Guest',
      tripDetails: {
        tripId: 'trip-001',
        title: 'Test Trip',
        destination: 'AlUla',
        duration: '8 hours',
      },
      tripDate: testBooking.tripDate,
      meetingPoint: {
        name: 'Test Meeting Point',
        address: 'Test Address',
        time: '08:00',
      },
      status: TicketStatus.VALID,
      issuedAt: new Date(),
    });

    // Add invoice for the booking
    addMockInvoice({
      id: 'test-invoice',
      paymentId: 'test-payment',
      bookingId: testBooking.id,
      invoiceNumber: 'INV-TEST-001',
      touristInfo: {
        name: 'Test Guest',
        email: testGuestEmail,
        phone: '+966501234567',
      },
      items: [{
        description: 'Test Trip - 2 persons',
        quantity: 2,
        unitPrice: 850,
        total: 1700,
      }],
      subtotal: 1700,
      taxes: 0,
      total: 1700,
      currency: Currency.SAR,
      issuedAt: new Date(),
    });
  });

  describe('Booking Lookup', () => {
    it('should successfully lookup a booking with valid reference and email', async () => {
      const result = await lookupBooking({
        bookingReference: testGuestBookingReference,
        email: testGuestEmail,
      });

      expect(result.found).toBe(true);
      expect(result.booking).toBeDefined();
      expect(result.booking!.reference).toBe(testGuestBookingReference);
      expect(result.booking!.guestName).toBe('Test Guest');
      expect(result.booking!.hasTicket).toBe(true);
      expect(result.booking!.hasInvoice).toBe(true);
    });

    it('should fail lookup with invalid booking reference', async () => {
      const result = await lookupBooking({
        bookingReference: 'WJ-2024-INVALID',
        email: testGuestEmail,
      });

      expect(result.found).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should fail lookup with mismatched email', async () => {
      const result = await lookupBooking({
        bookingReference: testGuestBookingReference,
        email: 'wrong@example.com',
      });

      expect(result.found).toBe(false);
      expect(result.error).toContain('Email');
    });

    it('should be case-insensitive for email lookup', async () => {
      const result = await lookupBooking({
        bookingReference: testGuestBookingReference,
        email: testGuestEmail.toUpperCase(),
      });

      expect(result.found).toBe(true);
    });
  });

  describe('Ticket Retrieval by Lookup', () => {
    it('should retrieve ticket with valid lookup credentials', async () => {
      const ticket = await getTicketByLookup({
        bookingReference: testGuestBookingReference,
        email: testGuestEmail,
      });

      expect(ticket).toBeDefined();
      expect(ticket.ticketNumber).toBe('TKT-TEST-001');
      expect(ticket.status).toBe(TicketStatus.VALID);
    });

    it('should throw error for invalid credentials when getting ticket', async () => {
      await expect(
        getTicketByLookup({
          bookingReference: testGuestBookingReference,
          email: 'wrong@example.com',
        })
      ).rejects.toThrow(BookingLookupError);
    });
  });

  describe('Invoice Retrieval by Lookup', () => {
    it('should retrieve invoice with valid lookup credentials', async () => {
      const invoice = await getInvoiceByLookup({
        bookingReference: testGuestBookingReference,
        email: testGuestEmail,
      });

      expect(invoice).toBeDefined();
      expect(invoice.invoiceNumber).toBe('INV-TEST-001');
      expect(invoice.total).toBe(1700);
    });

    it('should throw error for invalid credentials when getting invoice', async () => {
      await expect(
        getInvoiceByLookup({
          bookingReference: 'WJ-2024-INVALID',
          email: testGuestEmail,
        })
      ).rejects.toThrow(BookingLookupError);
    });
  });

  describe('PDF Downloads by Lookup', () => {
    it('should download ticket PDF with valid credentials', async () => {
      const pdfBuffer = await downloadTicketByLookup({
        bookingReference: testGuestBookingReference,
        email: testGuestEmail,
      });

      expect(pdfBuffer).toBeInstanceOf(Buffer);
      expect(pdfBuffer.length).toBeGreaterThan(0);
    });

    it('should download invoice PDF with valid credentials', async () => {
      const pdfBuffer = await downloadInvoiceByLookup({
        bookingReference: testGuestBookingReference,
        email: testGuestEmail,
      });

      expect(pdfBuffer).toBeInstanceOf(Buffer);
      expect(pdfBuffer.length).toBeGreaterThan(0);
    });
  });

  describe('Cancellation Eligibility Check', () => {
    it('should return eligible for booking with future trip date', async () => {
      const eligibility = await canCancelBookingByLookup({
        bookingReference: testGuestBookingReference,
        email: testGuestEmail,
      });

      expect(eligibility.eligible).toBe(true);
      expect(eligibility.refundAmount).toBeGreaterThan(0);
    });

    it('should return not eligible for already cancelled booking', async () => {
      // Cancel the booking first
      testBooking.status = BookingStatus.CANCELLED;
      
      const eligibility = await canCancelBookingByLookup({
        bookingReference: testGuestBookingReference,
        email: testGuestEmail,
      });

      expect(eligibility.eligible).toBe(false);
      expect(eligibility.reason).toContain('already been cancelled');
    });

    it('should return not eligible for completed booking', async () => {
      // Mark booking as completed
      testBooking.status = BookingStatus.COMPLETED;
      
      const eligibility = await canCancelBookingByLookup({
        bookingReference: testGuestBookingReference,
        email: testGuestEmail,
      });

      expect(eligibility.eligible).toBe(false);
      expect(eligibility.reason).toContain('completed');
    });
  });

  describe('Booking Cancellation by Lookup', () => {
    it('should successfully cancel eligible booking', async () => {
      const result = await cancelBookingByLookup({
        bookingReference: testGuestBookingReference,
        email: testGuestEmail,
        reason: 'Changed travel plans',
      });

      expect(result.success).toBe(true);
      expect(result.status).toBe(BookingStatus.CANCELLED);
      expect(result.refundAmount).toBeGreaterThan(0);
    });

    it('should not cancel already cancelled booking', async () => {
      // Cancel booking first time
      await cancelBookingByLookup({
        bookingReference: testGuestBookingReference,
        email: testGuestEmail,
      });

      // Try to cancel again
      const result = await cancelBookingByLookup({
        bookingReference: testGuestBookingReference,
        email: testGuestEmail,
      });

      expect(result.success).toBe(false);
    });
  });

  describe('Guest Booking Reference Format', () => {
    it('should have booking reference in new format WJ-YYYY-XXXXXX', () => {
      const booking = getMockBookingByReference(testGuestBookingReference);
      expect(booking).toBeDefined();
      expect(booking!.bookingReference).toMatch(/^WJ-\d{4}-[A-Z0-9]{6}$/);
    });

    it('should generate new booking references in correct format', () => {
      const newReference = generateBookingReference();
      const year = new Date().getFullYear();
      expect(newReference).toMatch(new RegExp(`^WJ-${year}-[A-HJ-NP-Z2-9]{6}$`));
    });
  });
});
