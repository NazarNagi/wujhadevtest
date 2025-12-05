/**
 * Complete Test Ecosystem Seed Data
 * 3 Interconnected Actors: Tourist (Ahmed), Guide (Mohammed), Admin
 * 
 * This provides consistent test data for integration testing across the platform.
 */

import { UserRole, BookingStatus, Currency, TripStatus, BookingType } from '../../types/enums';
import { VerificationStatus } from '../../models/Guide';
import { WithdrawalStatus } from '../../models/WithdrawalRequest';
import { TransactionType, TransactionStatus } from '../../models/Transaction';
import { TicketStatus, NotificationType } from '../../types/enums';

// ============== TOURIST: Ahmed Al-Rashid ==============
export const TEST_TOURIST = {
  id: 'tourist-ahmed-001',
  email: 'ahmed.rashid@email.com',
  phone: '+966501234567',
  password: 'hashed_TestPassword123_1699999999999',
  role: UserRole.TOURIST,
  firstName: 'Ahmed',
  lastName: 'Al-Rashid',
  nationality: 'Saudi Arabia',
  passportNumber: 'SA12345678',
  preferredLanguage: 'Arabic',
  savedPaymentMethods: [],
  wishlist: ['trip-alula-001', 'trip-jeddah-001'],
  isEmailVerified: true,
  createdAt: new Date('2023-06-01'),
  updatedAt: new Date('2024-01-15'),
};

// ============== GUIDE: Mohammed Al-Harbi ==============
const defaultAvailableHours = {
  sunday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
  monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
  tuesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
  wednesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
  thursday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
  friday: { isAvailable: false, slots: [] },
  saturday: { isAvailable: true, slots: [{ start: '10:00', end: '16:00' }] },
};

export const TEST_GUIDE = {
  id: 'guide-mohammed-001',
  email: 'mohammed.harbi@email.com',
  phone: '+966509876543',
  password: 'hashed_GuidePassword123_1699999999999',
  role: UserRole.GUIDE,
  firstName: 'Mohammed',
  lastName: 'Al-Harbi',
  bio: 'Expert guide specializing in historical tours across Saudi Arabia. 5+ years of experience in Al-Ula, Jeddah, and Riyadh regions.',
  languages: ['Arabic', 'English', 'French'],
  specialties: ['Historical Tours', 'Cultural Experiences', 'Desert Adventures'],
  hourlyRate: 300,
  rating: 4.8,
  profileImage: 'https://example.com/guides/mohammed.jpg',
  coverImage: 'https://example.com/guides/mohammed-cover.jpg',
  isVerified: true,
  verificationStatus: VerificationStatus.VERIFIED,
  verificationDocuments: ['https://example.com/docs/mohammed-id.pdf', 'https://example.com/docs/mohammed-cert.pdf'],
  iban: 'SA0380000000608010167519',
  availableHours: defaultAvailableHours,
  completedTours: 45,
  reviewCount: 32,
  socialLinks: {
    instagram: 'mohammed_tours_ksa',
    twitter: 'mohammedtours',
  },
  isEmailVerified: true,
  createdAt: new Date('2022-03-15'),
  updatedAt: new Date('2024-01-01'),
};

// ============== ADMIN ==============
export const TEST_ADMIN = {
  id: 'admin-001',
  email: 'admin@wujha.com',
  password: 'hashed_AdminPassword123_1699999999999',
  role: UserRole.ADMIN,
  firstName: 'Admin',
  lastName: 'User',
  isEmailVerified: true,
  createdAt: new Date('2020-01-01'),
  updatedAt: new Date('2024-01-01'),
};

// ============== GUIDE'S TRIPS (3 trips) ==============
export const TEST_TRIPS = [
  {
    id: 'trip-alula-001',
    guideId: 'guide-mohammed-001',
    title: 'Ancient Al-Ula Heritage Tour',
    description: 'Explore the ancient wonders of AlUla, including Hegra (Saudi Arabia\'s first UNESCO World Heritage Site).',
    destination: 'Al-Ula',
    images: ['https://example.com/trips/alula-1.jpg', 'https://example.com/trips/alula-2.jpg'],
    durationHours: 8,
    maxParticipants: 15,
    currentParticipants: 0,
    price: 1500,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Transportation', 'Entrance fees', 'Lunch'],
    excludedServices: ['Personal expenses', 'Travel insurance'],
    meetingPoint: {
      name: 'AlUla Visitor Center',
      address: 'AlUla Heritage Road, AlUla',
      latitude: 26.6196,
      longitude: 37.9233,
      instructions: 'Meet at the main entrance',
    },
    itinerary: [
      { order: 1, time: '08:00', title: 'Welcome', description: 'Meet at visitor center', duration: 30, location: 'Visitor Center' },
      { order: 2, time: '08:30', title: 'Hegra Tour', description: 'Explore ancient tombs', duration: 180, location: 'Hegra' },
    ],
    startDates: [new Date('2024-03-01'), new Date('2024-03-15'), new Date('2024-04-01')],
    status: TripStatus.PUBLISHED,
    rating: 4.9,
    reviewCount: 15,
    createdAt: new Date('2023-01-15'),
    updatedAt: new Date('2024-01-01'),
    categories: ['Historical', 'Cultural'],
    languages: ['Arabic', 'English', 'French'],
  },
  {
    id: 'trip-jeddah-001',
    guideId: 'guide-mohammed-001',
    title: 'Historic Jeddah Walking Tour',
    description: 'Discover the historic Al-Balad district of Jeddah with its traditional architecture.',
    destination: 'Jeddah',
    images: ['https://example.com/trips/jeddah-1.jpg'],
    durationHours: 4,
    maxParticipants: 12,
    currentParticipants: 0,
    price: 800,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Refreshments'],
    excludedServices: ['Transportation', 'Lunch'],
    meetingPoint: {
      name: 'Al-Balad Gate',
      address: 'Al-Balad, Jeddah',
      latitude: 21.4858,
      longitude: 39.1925,
      instructions: 'Meet at Bab Makkah',
    },
    itinerary: [
      { order: 1, time: '17:00', title: 'Welcome', description: 'Introduction to Al-Balad', duration: 15, location: 'Al-Balad' },
    ],
    startDates: [new Date('2024-02-20'), new Date('2024-03-10')],
    status: TripStatus.PUBLISHED,
    rating: 4.7,
    reviewCount: 10,
    createdAt: new Date('2023-06-01'),
    updatedAt: new Date('2024-01-01'),
    categories: ['Historical', 'City Tour'],
    languages: ['Arabic', 'English'],
  },
  {
    id: 'trip-riyadh-001',
    guideId: 'guide-mohammed-001',
    title: 'Riyadh City Explorer',
    description: 'Experience the best of Saudi Arabia\'s capital city including Diriyah and modern landmarks.',
    destination: 'Riyadh',
    images: ['https://example.com/trips/riyadh-1.jpg'],
    durationHours: 6,
    maxParticipants: 10,
    currentParticipants: 0,
    price: 600,
    currency: Currency.SAR,
    includedServices: ['Professional guide', 'Transportation', 'Lunch'],
    excludedServices: ['Museum fees'],
    meetingPoint: {
      name: 'Kingdom Centre Tower',
      address: 'King Fahd Road, Riyadh',
      latitude: 24.7136,
      longitude: 46.6753,
      instructions: 'Meet at lobby',
    },
    itinerary: [
      { order: 1, time: '09:00', title: 'City Tour', description: 'Visit major landmarks', duration: 240, location: 'Riyadh' },
    ],
    startDates: [new Date('2024-02-25'), new Date('2024-03-05')],
    status: TripStatus.PUBLISHED,
    rating: 4.6,
    reviewCount: 7,
    createdAt: new Date('2023-08-01'),
    updatedAt: new Date('2024-01-01'),
    categories: ['City Tour', 'Cultural'],
    languages: ['Arabic', 'English'],
  },
];

// ============== TOURIST'S BOOKINGS (3 bookings - different statuses) ==============
export const TEST_BOOKINGS = [
  {
    id: 'booking-pending-001',
    bookingReference: 'WJ-2024-TEST001',
    tripId: 'trip-alula-001',
    guideId: 'guide-mohammed-001',
    touristId: 'tourist-ahmed-001',
    bookingType: BookingType.TRIP,
    numberOfPeople: 2,
    totalPrice: 3000, // 1500 * 2
    currency: Currency.SAR,
    status: BookingStatus.PENDING,
    bookingDate: new Date('2024-01-20'),
    tripDate: new Date('2024-03-01'),
    specialRequests: 'Wheelchair accessible route if possible',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
  },
  {
    id: 'booking-confirmed-001',
    bookingReference: 'WJ-2024-TEST002',
    tripId: 'trip-jeddah-001',
    guideId: 'guide-mohammed-001',
    touristId: 'tourist-ahmed-001',
    bookingType: BookingType.TRIP,
    numberOfPeople: 1,
    totalPrice: 800,
    currency: Currency.SAR,
    status: BookingStatus.CONFIRMED,
    bookingDate: new Date('2024-01-15'),
    tripDate: new Date('2024-02-20'),
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-16'),
  },
  {
    id: 'booking-completed-001',
    bookingReference: 'WJ-2024-TEST003',
    tripId: 'trip-riyadh-001',
    guideId: 'guide-mohammed-001',
    touristId: 'tourist-ahmed-001',
    bookingType: BookingType.TRIP,
    numberOfPeople: 1,
    totalPrice: 600,
    currency: Currency.SAR,
    status: BookingStatus.COMPLETED,
    bookingDate: new Date('2023-12-01'),
    tripDate: new Date('2023-12-15'),
    createdAt: new Date('2023-12-01'),
    updatedAt: new Date('2023-12-16'),
  },
];

// ============== TOURIST'S REVIEWS ==============
export const TEST_REVIEWS = [
  {
    id: 'review-001',
    tripId: 'trip-riyadh-001',
    touristId: 'tourist-ahmed-001',
    guideId: 'guide-mohammed-001',
    rating: 5,
    title: 'Amazing experience!',
    comment: 'Mohammed was an excellent guide. Very knowledgeable about Riyadh history and culture. Highly recommended!',
    images: [],
    createdAt: new Date('2023-12-17'),
    updatedAt: new Date('2023-12-17'),
  },
];

// ============== GUIDE'S EARNINGS ==============
export const TEST_GUIDE_EARNINGS = {
  guideId: 'guide-mohammed-001',
  totalEarnings: 2465, // (1500 + 800 + 600) * 0.85 (after 15% platform fee)
  pendingEarnings: 1000, // From pending withdrawal
  availableBalance: 1465,
  totalWithdrawn: 500, // From completed withdrawal
  platformFeePercentage: 15,
  currency: Currency.SAR,
};

// ============== GUIDE'S WITHDRAWALS ==============
export const TEST_WITHDRAWALS = [
  {
    id: 'withdrawal-pending-001',
    guideId: 'guide-mohammed-001',
    amount: 1000,
    currency: Currency.SAR,
    iban: 'SA0380000000608010167519',
    bankName: 'Al Rajhi Bank',
    accountHolderName: 'Mohammed Al-Harbi',
    status: WithdrawalStatus.PENDING,
    requestedAt: new Date('2024-01-18'),
  },
  {
    id: 'withdrawal-completed-001',
    guideId: 'guide-mohammed-001',
    amount: 500,
    currency: Currency.SAR,
    iban: 'SA0380000000608010167519',
    bankName: 'Al Rajhi Bank',
    accountHolderName: 'Mohammed Al-Harbi',
    status: WithdrawalStatus.COMPLETED,
    requestedAt: new Date('2024-01-05'),
    processedAt: new Date('2024-01-08'),
    transactionReference: 'BANK-REF-TEST001',
  },
];

// ============== GUIDE'S BANK ACCOUNT ==============
export const TEST_BANK_ACCOUNT = {
  id: 'bank-mohammed-001',
  guideId: 'guide-mohammed-001',
  iban: 'SA0380000000608010167519',
  bankName: 'Al Rajhi Bank',
  accountHolderName: 'Mohammed Al-Harbi',
  isDefault: true,
  isVerified: true,
  createdAt: new Date('2022-03-20'),
};

// ============== PAYMENTS ==============
export const TEST_PAYMENTS = [
  {
    id: 'payment-test-001',
    bookingId: 'booking-completed-001',
    amount: 600,
    currency: Currency.SAR,
    method: 'CARD',
    status: 'COMPLETED',
    transactionId: 'TXN-TEST-001',
    paidAt: new Date('2023-12-01'),
    invoiceNumber: 'INV-TEST-001',
    createdAt: new Date('2023-12-01'),
    updatedAt: new Date('2023-12-01'),
  },
  {
    id: 'payment-test-002',
    bookingId: 'booking-confirmed-001',
    amount: 800,
    currency: Currency.SAR,
    method: 'CARD',
    status: 'COMPLETED',
    transactionId: 'TXN-TEST-002',
    paidAt: new Date('2024-01-15'),
    invoiceNumber: 'INV-TEST-002',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
];

// ============== TICKETS ==============
export const TEST_TICKETS = [
  {
    id: 'ticket-test-001',
    bookingId: 'booking-confirmed-001',
    ticketNumber: 'TKT-TEST001-XY78',
    qrCode: 'data:image/png;base64,TEST_QR_CODE_DATA',
    touristName: 'Ahmed Al-Rashid',
    tripDetails: {
      tripId: 'trip-jeddah-001',
      title: 'Historic Jeddah Walking Tour',
      destination: 'Jeddah',
      duration: '4 hours',
    },
    tripDate: new Date('2024-02-20'),
    meetingPoint: {
      name: 'Al-Balad Gate',
      address: 'Al-Balad, Jeddah',
      time: '17:00',
    },
    status: TicketStatus.VALID,
    generatedAt: new Date('2024-01-16'),
  },
];

// ============== NOTIFICATIONS ==============
export const TEST_NOTIFICATIONS = [
  {
    id: 'notif-test-001',
    userId: 'guide-mohammed-001',
    type: NotificationType.SYSTEM, // Generic notification for new bookings
    title: 'New Booking Request',
    message: 'You have a new booking request for Al-Ula Heritage Tour',
    data: { bookingId: 'booking-pending-001' },
    isRead: false,
    createdAt: new Date('2024-01-20'),
  },
  {
    id: 'notif-test-002',
    userId: 'tourist-ahmed-001',
    type: NotificationType.BOOKING_CONFIRMED,
    title: 'Booking Confirmed',
    message: 'Your booking for Historic Jeddah Walking Tour has been confirmed',
    data: { bookingId: 'booking-confirmed-001' },
    isRead: true,
    createdAt: new Date('2024-01-16'),
  },
];

// ============== TRANSACTIONS ==============
export const TEST_TRANSACTIONS = [
  {
    id: 'txn-test-001',
    guideId: 'guide-mohammed-001',
    bookingId: 'booking-completed-001',
    type: TransactionType.EARNING,
    amount: 510, // 600 * 0.85
    currency: Currency.SAR,
    description: 'Earnings from Riyadh City Explorer - 1 person',
    status: TransactionStatus.COMPLETED,
    createdAt: new Date('2023-12-16'),
  },
  {
    id: 'txn-test-002',
    guideId: 'guide-mohammed-001',
    bookingId: 'booking-completed-001',
    type: TransactionType.PLATFORM_FEE,
    amount: -90, // 600 * 0.15
    currency: Currency.SAR,
    description: 'Platform fee (15%) for booking-completed-001',
    status: TransactionStatus.COMPLETED,
    createdAt: new Date('2023-12-16'),
  },
];

// ============== AVAILABILITY SCHEDULE ==============
export const TEST_AVAILABILITY_SCHEDULE = {
  guideId: 'guide-mohammed-001',
  weeklySchedule: {
    sunday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
    monday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
    tuesday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
    wednesday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
    thursday: { isAvailable: true, slots: [{ startTime: '09:00', endTime: '18:00' }] },
    friday: { isAvailable: false, slots: [] },
    saturday: { isAvailable: true, slots: [{ startTime: '10:00', endTime: '16:00' }] },
  },
  blockedDates: [
    { date: new Date('2024-03-15'), reason: 'Personal day' },
  ],
  customAvailability: [],
};

// ============== HELPER: Export all test data together ==============
export const COMPLETE_TEST_ECOSYSTEM = {
  tourist: TEST_TOURIST,
  guide: TEST_GUIDE,
  admin: TEST_ADMIN,
  trips: TEST_TRIPS,
  bookings: TEST_BOOKINGS,
  reviews: TEST_REVIEWS,
  guideEarnings: TEST_GUIDE_EARNINGS,
  withdrawals: TEST_WITHDRAWALS,
  bankAccount: TEST_BANK_ACCOUNT,
  payments: TEST_PAYMENTS,
  tickets: TEST_TICKETS,
  notifications: TEST_NOTIFICATIONS,
  transactions: TEST_TRANSACTIONS,
  availabilitySchedule: TEST_AVAILABILITY_SCHEDULE,
};
