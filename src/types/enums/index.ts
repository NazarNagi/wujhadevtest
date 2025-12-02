/**
 * User role types in the system
 */
export enum UserRole {
  TOURIST = 'TOURIST',
  GUIDE = 'GUIDE',
  ADMIN = 'ADMIN'
}

/**
 * Booking status types
 */
export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED'
}

/**
 * Trip status types
 */
export enum TripStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  CANCELLED = 'CANCELLED'
}

/**
 * Payment status types
 */
export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED'
}

/**
 * Payment method types
 */
export enum PaymentMethodType {
  CARD = 'CARD',
  APPLE_PAY = 'APPLE_PAY',
  MADA = 'MADA',
  STC_PAY = 'STC_PAY'
}

/**
 * Ticket status types
 */
export enum TicketStatus {
  VALID = 'VALID',
  USED = 'USED',
  CANCELLED = 'CANCELLED'
}

/**
 * Booking type - trip or custom guide
 */
export enum BookingType {
  TRIP = 'TRIP',
  CUSTOM_GUIDE = 'CUSTOM_GUIDE'
}

/**
 * Notification types
 */
export enum NotificationType {
  BOOKING_CONFIRMED = 'BOOKING_CONFIRMED',
  BOOKING_CANCELLED = 'BOOKING_CANCELLED',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  PAYMENT_REFUNDED = 'PAYMENT_REFUNDED',
  TRIP_REMINDER = 'TRIP_REMINDER',
  REVIEW_RESPONSE = 'REVIEW_RESPONSE',
  PROMOTION = 'PROMOTION',
  SYSTEM = 'SYSTEM',
  // Guide approval notifications
  GUIDE_APPROVED = 'GUIDE_APPROVED',
  GUIDE_REJECTED = 'GUIDE_REJECTED',
  GUIDE_DOCUMENTS_REQUESTED = 'GUIDE_DOCUMENTS_REQUESTED',
  GUIDE_AUTO_APPROVED = 'GUIDE_AUTO_APPROVED',
  // Withdrawal notifications
  WITHDRAWAL_APPROVED = 'WITHDRAWAL_APPROVED',
  WITHDRAWAL_REJECTED = 'WITHDRAWAL_REJECTED',
  WITHDRAWAL_PROCESSING = 'WITHDRAWAL_PROCESSING',
  WITHDRAWAL_COMPLETED = 'WITHDRAWAL_COMPLETED',
  WITHDRAWAL_AUTO_APPROVED = 'WITHDRAWAL_AUTO_APPROVED',
  // Admin content management notifications
  ACCOUNT_SUSPENDED = 'ACCOUNT_SUSPENDED',
  ACCOUNT_REACTIVATED = 'ACCOUNT_REACTIVATED',
  ACCOUNT_DELETED = 'ACCOUNT_DELETED',
  TRIP_SUSPENDED = 'TRIP_SUSPENDED',
  TRIP_REACTIVATED = 'TRIP_REACTIVATED',
  TRIP_FEATURED = 'TRIP_FEATURED',
  BOOKING_CANCELLED_BY_ADMIN = 'BOOKING_CANCELLED_BY_ADMIN',
  REFUND_PROCESSED = 'REFUND_PROCESSED',
  REVIEW_HIDDEN = 'REVIEW_HIDDEN',
  REVIEW_DELETED = 'REVIEW_DELETED',
}

/**
 * Currency types
 */
export enum Currency {
  SAR = 'SAR',
  USD = 'USD'
}

/**
 * Refund status types
 */
export enum RefundStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  PROCESSED = 'PROCESSED'
}
