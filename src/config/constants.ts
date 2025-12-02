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
 * Admin configuration
 */
export const ADMIN_CONFIG = {
  /** Number of days after registration when auto-approval triggers */
  AUTO_APPROVAL_DAYS: 7,
  /** Admin session timeout in minutes */
  SESSION_TIMEOUT_MINUTES: 30,
  /** Minimum password length for admin accounts */
  PASSWORD_MIN_LENGTH: 12,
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
 * Platform configuration for guides
 */
export const PLATFORM = {
  /** Platform fee percentage taken from guide earnings */
  PLATFORM_FEE_PERCENTAGE: 15,
  /** Minimum withdrawal amount in SAR */
  MINIMUM_WITHDRAWAL: 100,
  /** Days to process withdrawal */
  WITHDRAWAL_PROCESSING_DAYS: 3,
  /** Days earnings are held before available */
  EARNINGS_HOLD_DAYS: 7,
};

/**
 * Withdrawal configuration for admin processing
 */
export const WITHDRAWAL_CONFIG = {
  /** Number of days after request when auto-approval triggers */
  AUTO_APPROVAL_DAYS: 3,
  /** Minimum withdrawal amount in SAR */
  MIN_WITHDRAWAL_AMOUNT: 100,
  /** Maximum withdrawal amount per request in SAR */
  MAX_WITHDRAWAL_AMOUNT: 50000,
  /** Daily withdrawal limit per guide in SAR */
  DAILY_WITHDRAWAL_LIMIT: 100000,
};

/**
 * Guide constants
 */
export const GUIDE = {
  /** Maximum bio length */
  MAX_BIO_LENGTH: 2000,
  /** Maximum languages */
  MAX_LANGUAGES: 10,
  /** Maximum specialties */
  MAX_SPECIALTIES: 10,
  /** Minimum hourly rate in SAR */
  MIN_HOURLY_RATE: 50,
  /** Maximum hourly rate in SAR */
  MAX_HOURLY_RATE: 2000,
  /** Maximum trip images */
  MAX_TRIP_IMAGES: 20,
  /** Maximum bank accounts */
  MAX_BANK_ACCOUNTS: 5,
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
