/**
 * Ticket Service
 * Handles ticket generation, retrieval, validation, and delivery
 */

import { Ticket } from '../../models/Ticket';
import { TicketValidation } from '../../types/dto';
import { TicketStatus, BookingStatus } from '../../types/enums';
import {
  getMockTicketById,
  getMockTicketByNumber,
  getMockTicketByBookingId,
  addMockTicket,
  updateMockTicket,
} from '../../repositories/mockData/stores';
import { getMockBookingById, getMockBookingsByTourist } from '../../repositories/mockData/bookings';
import { getMockTripById } from '../../repositories/mockData/trips';
import { generateId, generateTicketNumber } from '../../utils/generators';
import { generateQRCode, validateQRCode } from '../shared/qrCodeService';
import { generateTicketPDF } from '../shared/pdfService';
import { sendTicketEmail } from '../shared/emailService';
import { formatDuration } from '../../utils/formatters';

/**
 * Custom error class for ticket errors
 */
export class TicketError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message);
    this.name = 'TicketError';
  }
}

/**
 * Generates a ticket for a booking
 * @param bookingId - Booking ID
 * @returns Generated ticket
 * @throws TicketError if generation fails
 */
export async function generateTicket(bookingId: string): Promise<Ticket> {
  // Check if ticket already exists
  const existingTicket = getMockTicketByBookingId(bookingId);
  if (existingTicket) {
    return existingTicket;
  }

  // Get booking
  const booking = getMockBookingById(bookingId);
  if (!booking) {
    throw new TicketError('Booking not found', 'BOOKING_NOT_FOUND');
  }

  // Verify booking is confirmed
  if (booking.status !== BookingStatus.CONFIRMED && booking.status !== BookingStatus.COMPLETED) {
    throw new TicketError('Cannot generate ticket for non-confirmed booking', 'BOOKING_NOT_CONFIRMED');
  }

  // Get trip
  const trip = getMockTripById(booking.tripId);
  if (!trip) {
    throw new TicketError('Trip not found', 'TRIP_NOT_FOUND');
  }

  // Get tourist/guest name
  let touristName: string;
  if (booking.touristId) {
    const { getMockTouristById } = await import('../../repositories/mockData/tourists');
    const tourist = getMockTouristById(booking.touristId);
    touristName = tourist ? `${tourist.firstName} ${tourist.lastName}` : 'Guest';
  } else if (booking.guestInfo) {
    touristName = `${booking.guestInfo.firstName} ${booking.guestInfo.lastName}`;
  } else {
    touristName = 'Guest';
  }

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

  return ticket;
}

/**
 * Gets a ticket by its number
 * @param ticketNumber - Ticket number
 * @returns Ticket
 * @throws TicketError if not found
 */
export async function getTicket(ticketNumber: string): Promise<Ticket> {
  const ticket = getMockTicketByNumber(ticketNumber);
  if (!ticket) {
    throw new TicketError('Ticket not found', 'NOT_FOUND');
  }
  return ticket;
}

/**
 * Gets a ticket by booking ID
 * @param bookingId - Booking ID
 * @returns Ticket
 * @throws TicketError if not found
 */
export async function getTicketByBooking(bookingId: string): Promise<Ticket> {
  const ticket = getMockTicketByBookingId(bookingId);
  if (!ticket) {
    throw new TicketError('Ticket not found for this booking', 'NOT_FOUND');
  }
  return ticket;
}

/**
 * Downloads a ticket as PDF
 * @param ticketNumber - Ticket number
 * @returns PDF buffer
 * @throws TicketError if not found
 */
export async function downloadTicketPDF(ticketNumber: string): Promise<Buffer> {
  const ticket = getMockTicketByNumber(ticketNumber);
  if (!ticket) {
    throw new TicketError('Ticket not found', 'NOT_FOUND');
  }

  return generateTicketPDF(ticket);
}

/**
 * Emails a ticket to a specified email address
 * @param ticketNumber - Ticket number
 * @param email - Email address to send to
 * @throws TicketError if not found
 */
export async function emailTicket(ticketNumber: string, email: string): Promise<void> {
  const ticket = getMockTicketByNumber(ticketNumber);
  if (!ticket) {
    throw new TicketError('Ticket not found', 'NOT_FOUND');
  }

  const pdfBuffer = await generateTicketPDF(ticket);
  await sendTicketEmail(
    email,
    ticket.touristName,
    ticketNumber,
    ticket.tripDetails.title,
    pdfBuffer
  );
}

/**
 * Validates a ticket QR code
 * @param qrCode - QR code data
 * @returns Ticket validation result
 */
export async function validateTicketQR(qrCode: string): Promise<TicketValidation> {
  // Parse QR code
  const qrData = validateQRCode(qrCode);
  if (!qrData) {
    return {
      isValid: false,
      message: 'Invalid QR code format',
    };
  }

  // Get ticket
  const ticket = getMockTicketByNumber(qrData.ticketNumber);
  if (!ticket) {
    return {
      isValid: false,
      message: 'Ticket not found',
    };
  }

  // Check ticket status
  if (ticket.status === TicketStatus.CANCELLED) {
    return {
      isValid: false,
      ticket: {
        ticketNumber: ticket.ticketNumber,
        touristName: ticket.touristName,
        tripTitle: ticket.tripDetails.title,
        tripDate: ticket.tripDate,
      },
      message: 'Ticket has been cancelled',
    };
  }

  if (ticket.status === TicketStatus.USED) {
    return {
      isValid: false,
      ticket: {
        ticketNumber: ticket.ticketNumber,
        touristName: ticket.touristName,
        tripTitle: ticket.tripDetails.title,
        tripDate: ticket.tripDate,
      },
      message: 'Ticket has already been used',
    };
  }

  // Check trip date
  const tripDateStr = new Date(ticket.tripDate).toDateString();
  const todayStr = new Date().toDateString();
  
  if (tripDateStr !== todayStr) {
    const tripDate = new Date(ticket.tripDate);
    const today = new Date();
    if (tripDate < today) {
      return {
        isValid: false,
        ticket: {
          ticketNumber: ticket.ticketNumber,
          touristName: ticket.touristName,
          tripTitle: ticket.tripDetails.title,
          tripDate: ticket.tripDate,
        },
        message: 'Trip date has passed',
      };
    }
  }

  return {
    isValid: true,
    ticket: {
      ticketNumber: ticket.ticketNumber,
      touristName: ticket.touristName,
      tripTitle: ticket.tripDetails.title,
      tripDate: ticket.tripDate,
    },
    message: 'Valid ticket',
  };
}

/**
 * Marks a ticket as used
 * @param ticketNumber - Ticket number
 * @returns Updated ticket
 * @throws TicketError if not found or invalid
 */
export async function markTicketAsUsed(ticketNumber: string): Promise<Ticket> {
  const ticket = getMockTicketByNumber(ticketNumber);
  if (!ticket) {
    throw new TicketError('Ticket not found', 'NOT_FOUND');
  }

  if (ticket.status !== TicketStatus.VALID) {
    throw new TicketError(`Cannot mark ticket as used. Current status: ${ticket.status}`, 'INVALID_STATUS');
  }

  const updatedTicket = updateMockTicket(ticket.id, { status: TicketStatus.USED });
  if (!updatedTicket) {
    throw new TicketError('Failed to update ticket', 'UPDATE_FAILED');
  }

  return updatedTicket;
}

/**
 * Gets all tickets for a registered tourist
 * @param touristId - Tourist ID
 * @returns List of tickets
 */
export async function getMyTickets(touristId: string): Promise<Ticket[]> {
  const bookings = getMockBookingsByTourist(touristId);
  const tickets: Ticket[] = [];

  for (const booking of bookings) {
    const ticket = getMockTicketByBookingId(booking.id);
    if (ticket) {
      tickets.push(ticket);
    }
  }

  // Sort by trip date (upcoming first)
  tickets.sort((a, b) => new Date(a.tripDate).getTime() - new Date(b.tripDate).getTime());

  return tickets;
}
