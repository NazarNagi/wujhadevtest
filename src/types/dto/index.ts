import { PaymentMethodType, Currency } from '../enums';

// Export guide DTOs
export * from './guide';

// Export booking lookup DTOs
export * from './bookingLookup';

// Export admin DTOs
export * from './admin';

/**
 * Data transfer object for tourist registration
 */
export interface RegisterDTO {
  email: string;
  phone: string;
  password: string;
  firstName: string;
  lastName: string;
  nationality?: string;
  preferredLanguage?: string;
}

/**
 * Data transfer object for tourist profile updates
 */
export interface UpdateProfileDTO {
  firstName?: string;
  lastName?: string;
  phone?: string;
  nationality?: string;
  passportNumber?: string;
  preferredLanguage?: string;
}

/**
 * Authentication result
 */
export interface AuthResult {
  tourist: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  token: string;
  expiresAt: Date;
}

/**
 * Trip search filters
 */
export interface TripSearchFilters {
  query?: string;
  destination?: string;
  priceMin?: number;
  priceMax?: number;
  duration?: string;
  rating?: number;
  dateFrom?: Date;
  dateTo?: Date;
  language?: string;
  guideId?: string;
  page?: number;
  limit?: number;
}

/**
 * Paginated result wrapper
 */
export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Guest information for booking
 */
export interface GuestInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

/**
 * Create booking data transfer object
 */
export interface CreateBookingDTO {
  tripId: string;
  numberOfPeople: number;
  tripDate: Date;
  specialRequests?: string;
}

/**
 * Guest booking data transfer object
 */
export interface CreateGuestBookingDTO {
  tripId: string;
  guestInfo: GuestInfo;
  numberOfPeople: number;
  tripDate: Date;
  specialRequests?: string;
}

/**
 * Booking filters
 */
export interface BookingFilters {
  status?: string;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
}

/**
 * Payment data transfer object
 */
export interface PaymentDTO {
  method: PaymentMethodType;
  cardDetails?: CardDetails;
}

/**
 * Card details for payment
 */
export interface CardDetails {
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  cardholderName: string;
}

/**
 * Payment result
 */
export interface PaymentResult {
  paymentId: string;
  status: string;
  transactionId: string;
  invoice: {
    id: string;
    invoiceNumber: string;
  };
  ticket: {
    id: string;
    ticketNumber: string;
    qrCode: string;
  };
}

/**
 * Payment intent for guest booking
 */
export interface PaymentIntent {
  bookingId: string;
  amount: number;
  currency: Currency;
  clientSecret: string;
  expiresAt: Date;
}

/**
 * Add payment method DTO
 */
export interface PaymentMethodDTO {
  type: PaymentMethodType;
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cardholderName: string;
  isDefault?: boolean;
}

/**
 * Create review DTO
 */
export interface CreateReviewDTO {
  tripId?: string;
  guideId?: string;
  rating: number;
  title: string;
  comment: string;
  images?: string[];
}

/**
 * Update review DTO
 */
export interface UpdateReviewDTO {
  rating?: number;
  title?: string;
  comment?: string;
  images?: string[];
}

/**
 * Custom guide booking DTO
 */
export interface CreateCustomGuideBookingDTO {
  guideId: string;
  startDateTime: Date;
  hours: number;
  location: string;
  requirements: string;
}

/**
 * Price breakdown
 */
export interface PriceBreakdown {
  hourlyRate: number;
  hours: number;
  subtotal: number;
  serviceFee: number;
  taxes: number;
  total: number;
  currency: Currency;
}

/**
 * Available time slots
 */
export interface AvailableSlots {
  guideId: string;
  date: Date;
  slots: AvailableTimeSlot[];
}

/**
 * Time slot with availability status
 */
export interface AvailableTimeSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

/**
 * Notification filters
 */
export interface NotificationFilters {
  isRead?: boolean;
  type?: string;
  page?: number;
  limit?: number;
}

/**
 * Notification preferences
 */
export interface NotificationPreferences {
  bookingUpdates: boolean;
  paymentUpdates: boolean;
  tripReminders: boolean;
  promotions: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
}

/**
 * Cancellation result
 */
export interface CancellationResult {
  bookingId: string;
  status: string;
  refundAmount?: number;
  refundStatus?: string;
  message: string;
}

/**
 * Refund request
 */
export interface RefundRequest {
  id: string;
  bookingId: string;
  amount: number;
  reason: string;
  status: string;
  requestedAt: Date;
}

/**
 * Ticket validation result
 */
export interface TicketValidation {
  isValid: boolean;
  ticket?: {
    ticketNumber: string;
    touristName: string;
    tripTitle: string;
    tripDate: Date;
  };
  message: string;
}

/**
 * Date range filter
 */
export interface DateRange {
  from: Date;
  to: Date;
}
