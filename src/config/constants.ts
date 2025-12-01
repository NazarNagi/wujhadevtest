/**
 * Application constants
 */

export const APP_NAME = 'Wujha Trip';
export const DEFAULT_CURRENCY = 'SAR';
export const DEFAULT_LANGUAGE = 'en';

/**
 * Pagination defaults
 */
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
};

/**
 * Booking constants
 */
export const BOOKING = {
  /** Maximum people per booking */
  MAX_PEOPLE: 20,
  /** Minimum hours before trip for free cancellation */
  FREE_CANCELLATION_HOURS: 24,
  /** Cancellation fee percentage after free cancellation window */
  CANCELLATION_FEE_PERCENT: 20,
  /** Maximum days in advance for booking */
  MAX_ADVANCE_DAYS: 365,
};

/**
 * Custom guide booking constants
 */
export const CUSTOM_GUIDE_BOOKING = {
  /** Minimum hours for custom booking */
  MIN_HOURS: 2,
  /** Maximum hours for single booking */
  MAX_HOURS: 12,
  /** Service fee percentage */
  SERVICE_FEE_PERCENT: 10,
  /** Tax percentage */
  TAX_PERCENT: 15,
};

/**
 * Payment constants
 */
export const PAYMENT = {
  /** Payment intent expiry in minutes */
  INTENT_EXPIRY_MINUTES: 30,
  /** Refund processing days */
  REFUND_PROCESSING_DAYS: 5,
};

/**
 * Authentication constants
 */
export const AUTH = {
  /** Token expiry in hours */
  TOKEN_EXPIRY_HOURS: 24,
  /** Password reset token expiry in hours */
  RESET_TOKEN_EXPIRY_HOURS: 1,
  /** Email verification token expiry in hours */
  EMAIL_VERIFICATION_EXPIRY_HOURS: 24,
};

/**
 * Review constants
 */
export const REVIEW = {
  /** Minimum rating */
  MIN_RATING: 1,
  /** Maximum rating */
  MAX_RATING: 5,
  /** Maximum images per review */
  MAX_IMAGES: 5,
  /** Maximum comment length */
  MAX_COMMENT_LENGTH: 2000,
};

/**
 * KSA Destinations for trips
 */
export const KSA_DESTINATIONS = [
  'Riyadh',
  'Jeddah',
  'AlUla',
  'Neom',
  'Abha',
  'Taif',
  'Dammam',
  'Medina',
  'Mecca',
  'Tabuk',
  'Al Khobar',
  'Jubail',
  'Yanbu',
  'Jazan',
  'Najran',
  'Hail',
  'Red Sea',
  'Empty Quarter',
];

/**
 * Trip categories
 */
export const TRIP_CATEGORIES = [
  'Adventure',
  'Historical',
  'Cultural',
  'Food & Cuisine',
  'Nature',
  'Beach',
  'Desert',
  'City Tour',
  'Shopping',
  'Photography',
  'Hiking',
  'Family Friendly',
];

/**
 * Languages supported
 */
export const SUPPORTED_LANGUAGES = [
  'Arabic',
  'English',
  'French',
  'German',
  'Spanish',
  'Chinese',
  'Japanese',
  'Korean',
  'Russian',
  'Hindi',
  'Urdu',
];

/**
 * Guide specialties
 */
export const GUIDE_SPECIALTIES = [
  'Historical Tours',
  'Adventure Trips',
  'Food Tours',
  'Photography Tours',
  'Desert Safari',
  'City Tours',
  'Cultural Experiences',
  'Family Tours',
  'Luxury Travel',
  'Budget Travel',
];
