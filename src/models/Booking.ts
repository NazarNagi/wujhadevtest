import { BookingStatus, BookingType, Currency } from '../types/enums';
import { GuestInfo } from '../types/dto';

/**
 * Booking entity
 */
export interface Booking {
  /** Unique identifier */
  id: string;
  /** Reference number for looking up booking */
  bookingReference: string;
  /** ID of the trip being booked */
  tripId: string;
  /** ID of the guide (for custom trips) */
  guideId?: string;
  /** ID of the tourist (null for guests) */
  touristId?: string;
  /** Guest information (for non-registered users) */
  guestInfo?: GuestInfo;
  /** Type of booking */
  bookingType: BookingType;
  /** Number of people in the booking */
  numberOfPeople: number;
  /** Total price for the booking */
  totalPrice: number;
  /** Currency */
  currency: Currency;
  /** Booking status */
  status: BookingStatus;
  /** When the booking was made */
  bookingDate: Date;
  /** Date of the trip */
  tripDate: Date;
  /** Special requests from the tourist */
  specialRequests?: string;
  /** Cancellation reason (if cancelled) */
  cancellationReason?: string;
  /** Timestamp when booking was created */
  createdAt: Date;
  /** Timestamp when booking was last updated */
  updatedAt: Date;
}

/**
 * Booking details including trip and guide info
 */
export interface BookingDetails extends Booking {
  trip: {
    id: string;
    title: string;
    destination: string;
    meetingPoint: {
      name: string;
      address: string;
    };
    duration: number;
    images: string[];
  };
  guide?: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    profileImage?: string;
  };
  payment?: {
    id: string;
    status: string;
    amount: number;
    paidAt?: Date;
  };
  ticket?: {
    id: string;
    ticketNumber: string;
    qrCode: string;
    status: string;
  };
}
