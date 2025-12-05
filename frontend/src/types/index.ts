/**
 * Wujha Platform - TypeScript Types
 * Generated from backend models (Phase 1)
 * DO NOT modify manually - regenerate from backend
 */

// ============================================================================
// ENUMS (from src/types/enums/index.ts)
// ============================================================================

export enum UserRole {
  TOURIST = 'TOURIST',
  GUIDE = 'GUIDE',
  ADMIN = 'ADMIN',
}

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

export enum TripStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentMethodType {
  CARD = 'CARD',
  APPLE_PAY = 'APPLE_PAY',
  MADA = 'MADA',
  STC_PAY = 'STC_PAY',
}

export enum TicketStatus {
  VALID = 'VALID',
  USED = 'USED',
  CANCELLED = 'CANCELLED',
}

export enum BookingType {
  TRIP = 'TRIP',
  CUSTOM_GUIDE = 'CUSTOM_GUIDE',
}

export enum Currency {
  SAR = 'SAR',
  USD = 'USD',
}

export enum VerificationStatus {
  PENDING = 'pending',
  PENDING_VERIFICATION = 'pending_verification',
  SUBMITTED = 'submitted',
  DOCUMENTS_REQUESTED = 'documents_requested',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
}

export enum WithdrawalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export enum TransactionType {
  EARNING = 'earning',
  PLATFORM_FEE = 'platform_fee',
  WITHDRAWAL = 'withdrawal',
  REFUND_DEDUCTION = 'refund_deduction',
}

export enum TransactionStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export type AccountStatus = 'active' | 'suspended' | 'deleted';
export type ReviewStatus = 'visible' | 'hidden' | 'deleted';

// ============================================================================
// USER TYPES
// ============================================================================

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'tourist' | 'guide' | 'admin';
}

export interface Tourist extends User {
  role: 'tourist';
  phone: string;
  nationality?: string;
  passportNumber?: string;
  preferredLanguage: string;
  wishlist: string[];
  isEmailVerified: boolean;
  accountStatus: AccountStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Guide extends User {
  role: 'guide';
  phone: string;
  bio: string;
  languages: string[];
  specialties: string[];
  hourlyRate: number;
  rating: number;
  profileImage?: string;
  coverImage?: string;
  isVerified: boolean;
  verificationStatus: VerificationStatus;
  completedTours: number;
  reviewCount: number;
  socialLinks?: SocialLinks;
  accountStatus: AccountStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Admin extends User {
  role: 'admin';
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

export interface SocialLinks {
  instagram?: string;
  twitter?: string;
  facebook?: string;
  linkedin?: string;
  website?: string;
}

// ============================================================================
// TRIP TYPES
// ============================================================================

export interface MeetingPoint {
  name: string;
  address: string;
  latitude?: number;
  longitude?: number;
  instructions?: string;
}

export interface ItineraryItem {
  order: number;
  time: string;
  title: string;
  description: string;
  duration: number;
  location?: string;
}

export interface Trip {
  id: string;
  guideId: string;
  title: string;
  description: string;
  destination: string;
  images: string[];
  durationHours: number;
  durationDays?: number;
  maxParticipants: number;
  currentParticipants: number;
  price: number;
  currency: Currency;
  includedServices: string[];
  excludedServices: string[];
  meetingPoint: MeetingPoint;
  itinerary: ItineraryItem[];
  startDates: string[];
  status: TripStatus;
  rating: number;
  reviewCount: number;
  categories: string[];
  languages: string[];
  isFeatured?: boolean;
  isSuspended?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TripDetails extends Trip {
  guide: {
    id: string;
    firstName: string;
    lastName: string;
    rating: number;
    reviewCount: number;
    profileImage?: string;
    languages: string[];
  };
  recentReviews?: Review[];
}

// ============================================================================
// BOOKING TYPES
// ============================================================================

export interface GuestInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface Booking {
  id: string;
  bookingReference: string;
  tripId: string;
  guideId?: string;
  touristId?: string;
  guestInfo?: GuestInfo;
  bookingType: BookingType;
  numberOfPeople: number;
  totalPrice: number;
  currency: Currency;
  status: BookingStatus;
  bookingDate: string;
  tripDate: string;
  specialRequests?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingDetails extends Booking {
  trip: {
    id: string;
    title: string;
    destination: string;
    meetingPoint: MeetingPoint;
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
    paidAt?: string;
  };
  ticket?: Ticket;
}

// ============================================================================
// PAYMENT TYPES
// ============================================================================

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  currency: Currency;
  method: PaymentMethodType;
  status: PaymentStatus;
  transactionId?: string;
  paidAt?: string;
  refundedAt?: string;
  createdAt: string;
}

export interface PaymentMethod {
  id: string;
  touristId: string;
  type: PaymentMethodType;
  lastFourDigits: string;
  expiryDate: string;
  isDefault: boolean;
  cardholderName: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  paymentId: string;
  bookingId: string;
  invoiceNumber: string;
  touristInfo: {
    name: string;
    email: string;
    phone?: string;
  };
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
  subtotal: number;
  taxes: number;
  total: number;
  currency: Currency;
  issuedAt: string;
  pdfUrl?: string;
}

export interface Ticket {
  id: string;
  bookingId: string;
  ticketNumber: string;
  qrCode: string;
  touristName: string;
  tripDetails: {
    tripId: string;
    title: string;
    destination: string;
    duration: string;
  };
  tripDate: string;
  meetingPoint: {
    name: string;
    address: string;
    time: string;
  };
  status: TicketStatus;
  issuedAt: string;
}

// ============================================================================
// REVIEW TYPES
// ============================================================================

export interface GuideResponse {
  comment: string;
  respondedAt: string;
}

export interface Review {
  id: string;
  touristId: string;
  tripId?: string;
  guideId?: string;
  rating: number;
  title: string;
  comment: string;
  images: string[];
  guideResponse?: GuideResponse;
  status: ReviewStatus;
  isReported?: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// FINANCIAL TYPES
// ============================================================================

export interface GuideEarnings {
  guideId: string;
  totalEarnings: number;
  pendingEarnings: number;
  availableBalance: number;
  totalWithdrawn: number;
  platformFeePercentage: number;
  currency: Currency;
}

export interface Transaction {
  id: string;
  guideId: string;
  bookingId: string;
  type: TransactionType;
  amount: number;
  currency: Currency;
  description: string;
  status: TransactionStatus;
  createdAt: string;
}

export interface WithdrawalRequest {
  id: string;
  guideId: string;
  amount: number;
  currency: Currency;
  iban: string;
  bankName: string;
  accountHolderName: string;
  status: WithdrawalStatus;
  requestedAt: string;
  processedAt?: string;
  rejectionReason?: string;
  notes?: string;
}

export interface BankAccount {
  id: string;
  guideId: string;
  iban: string;
  bankName: string;
  accountHolderName: string;
  isDefault: boolean;
  isVerified: boolean;
  createdAt: string;
}

// ============================================================================
// NOTIFICATION TYPES
// ============================================================================

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

// ============================================================================
// API TYPES
// ============================================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
    details?: unknown;
  };
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// ============================================================================
// FILTER & SEARCH TYPES
// ============================================================================

export interface TripSearchFilters {
  query?: string;
  destination?: string;
  priceMin?: number;
  priceMax?: number;
  duration?: string;
  rating?: number;
  dateFrom?: string;
  dateTo?: string;
  language?: string;
  guideId?: string;
  page?: number;
  limit?: number;
}

export interface BookingFilters {
  status?: BookingStatus;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

// ============================================================================
// FORM INPUT TYPES (DTOs)
// ============================================================================

export interface TouristRegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  nationality?: string;
  preferredLanguage?: string;
}

export interface GuideRegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  bio?: string;
  languages?: string[];
  specialties?: string[];
  hourlyRate?: number;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface CreateTripInput {
  title: string;
  description: string;
  destination: string;
  durationHours: number;
  durationDays?: number;
  maxParticipants: number;
  price: number;
  currency?: Currency;
  includedServices: string[];
  excludedServices: string[];
  meetingPoint: MeetingPoint;
  itinerary?: ItineraryItem[];
  startDates?: string[];
  categories?: string[];
  languages?: string[];
  images?: string[];
}

export interface CreateBookingInput {
  tripId: string;
  numberOfPeople: number;
  tripDate: string;
  specialRequests?: string;
}

export interface CreateReviewInput {
  tripId?: string;
  guideId?: string;
  rating: number;
  title: string;
  comment: string;
  images?: string[];
}

export interface WithdrawalRequestInput {
  amount: number;
  bankAccountId?: string;
}

export interface UpdateProfileInput {
  firstName?: string;
  lastName?: string;
  phone?: string;
  nationality?: string;
  passportNumber?: string;
  preferredLanguage?: string;
}

export interface UpdateGuideProfileInput {
  firstName?: string;
  lastName?: string;
  phone?: string;
  bio?: string;
  languages?: string[];
  specialties?: string[];
  hourlyRate?: number;
  socialLinks?: SocialLinks;
}

// ============================================================================
// DASHBOARD TYPES
// ============================================================================

export interface GuideDashboard {
  totalTrips: number;
  publishedTrips: number;
  draftTrips: number;
  totalBookings: number;
  pendingBookings: number;
  upcomingBookings: number;
  completedBookings: number;
  totalEarnings: number;
  pendingEarnings: number;
  availableBalance: number;
  averageRating: number;
  totalReviews: number;
  unreadNotifications: number;
}

export interface AdminDashboard {
  totalTourists: number;
  totalGuides: number;
  pendingGuides: number;
  totalTrips: number;
  totalBookings: number;
  pendingWithdrawals: number;
  reportedReviews: number;
  totalRevenue: number;
}

// ============================================================================
// CONSTANTS (from backend)
// ============================================================================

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
] as const;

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
] as const;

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
] as const;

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
] as const;

// Business constraints
export const BOOKING_CONSTRAINTS = {
  MAX_PEOPLE: 20,
  FREE_CANCELLATION_HOURS: 24,
  CANCELLATION_FEE_PERCENT: 20,
  MAX_ADVANCE_DAYS: 365,
} as const;

export const GUIDE_CONSTRAINTS = {
  MIN_HOURLY_RATE: 50,
  MAX_HOURLY_RATE: 2000,
  MAX_BIO_LENGTH: 2000,
  MIN_BIO_LENGTH: 50,
  MAX_LANGUAGES: 10,
  MAX_SPECIALTIES: 10,
  MAX_TRIP_IMAGES: 20,
  MAX_BANK_ACCOUNTS: 5,
} as const;

export const WITHDRAWAL_CONSTRAINTS = {
  MIN_AMOUNT: 100,
  MAX_AMOUNT: 50000,
  DAILY_LIMIT: 100000,
} as const;

export const REVIEW_CONSTRAINTS = {
  MIN_RATING: 1,
  MAX_RATING: 5,
  MAX_IMAGES: 5,
  MAX_COMMENT_LENGTH: 2000,
  MIN_COMMENT_LENGTH: 10,
} as const;

