import { TicketStatus } from '../types/enums';

/**
 * Ticket entity
 */
export interface Ticket {
  /** Unique identifier */
  id: string;
  /** ID of the associated booking */
  bookingId: string;
  /** Ticket number (formatted) */
  ticketNumber: string;
  /** QR code data/URL */
  qrCode: string;
  /** Name on the ticket */
  touristName: string;
  /** Trip details summary */
  tripDetails: TicketTripDetails;
  /** Date of the trip */
  tripDate: Date;
  /** Meeting point information */
  meetingPoint: TicketMeetingPoint;
  /** Ticket status */
  status: TicketStatus;
  /** When ticket was issued */
  issuedAt: Date;
}

/**
 * Trip details for ticket
 */
export interface TicketTripDetails {
  tripId: string;
  title: string;
  destination: string;
  duration: string;
}

/**
 * Meeting point for ticket
 */
export interface TicketMeetingPoint {
  name: string;
  address: string;
  time: string;
}
