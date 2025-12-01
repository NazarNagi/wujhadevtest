import { BookingStatus, Currency } from '../types/enums';

/**
 * Custom Guide Booking entity - for hourly guide bookings
 * Only available for registered tourists
 */
export interface CustomGuideBooking {
  /** Unique identifier */
  id: string;
  /** Booking reference number */
  bookingReference: string;
  /** ID of the guide */
  guideId: string;
  /** ID of the tourist (required - registered only) */
  touristId: string;
  /** Start date and time */
  startDateTime: Date;
  /** End date and time */
  endDateTime: Date;
  /** Number of hours booked */
  hoursBooked: number;
  /** Hourly rate at time of booking */
  hourlyRate: number;
  /** Total price */
  totalPrice: number;
  /** Currency */
  currency: Currency;
  /** Meeting location */
  location: string;
  /** Requirements/notes from tourist */
  requirements: string;
  /** Booking status */
  status: BookingStatus;
  /** Timestamp when booking was created */
  createdAt: Date;
  /** Timestamp when booking was last updated */
  updatedAt: Date;
}
