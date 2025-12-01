import { Booking, BookingDetails } from '../../models/Booking';
import { CustomGuideBooking } from '../../models/CustomGuideBooking';
import { BookingStatus, BookingType, Currency } from '../../types/enums';
import { generateBookingReference } from '../../utils/generators';

/**
 * Sample bookings data - mutable for service operations
 */
export let mockBookings: Booking[] = [
  {
    id: 'booking-001',
    bookingReference: 'WJ-2024-ABC123',
    tripId: 'trip-001',
    guideId: 'guide-001',
    touristId: 'tourist-001',
    bookingType: BookingType.TRIP,
    numberOfPeople: 2,
    totalPrice: 1700,
    currency: Currency.SAR,
    status: BookingStatus.CONFIRMED,
    bookingDate: new Date('2024-01-10'),
    tripDate: new Date('2024-02-15'),
    specialRequests: 'Vegetarian lunch please',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: 'booking-002',
    bookingReference: 'WJ-2024-DEF456',
    tripId: 'trip-002',
    guideId: 'guide-002',
    touristId: 'tourist-002',
    bookingType: BookingType.TRIP,
    numberOfPeople: 4,
    totalPrice: 1400,
    currency: Currency.SAR,
    status: BookingStatus.PENDING,
    bookingDate: new Date('2024-01-12'),
    tripDate: new Date('2024-02-17'),
    createdAt: new Date('2024-01-12'),
    updatedAt: new Date('2024-01-12'),
  },
  {
    id: 'booking-003',
    bookingReference: 'WJ-2023-GHI789',
    tripId: 'trip-005',
    guideId: 'guide-004',
    touristId: 'tourist-003',
    bookingType: BookingType.TRIP,
    numberOfPeople: 5,
    totalPrice: 2000,
    currency: Currency.SAR,
    status: BookingStatus.COMPLETED,
    bookingDate: new Date('2023-12-01'),
    tripDate: new Date('2023-12-15'),
    createdAt: new Date('2023-12-01'),
    updatedAt: new Date('2023-12-16'),
  },
  {
    id: 'booking-004',
    bookingReference: 'WJ-2024-JKL012',
    tripId: 'trip-003',
    guideId: 'guide-003',
    guestInfo: {
      firstName: 'Michael',
      lastName: 'Brown',
      email: 'michael.brown@example.com',
      phone: '+447911123456',
    },
    bookingType: BookingType.TRIP,
    numberOfPeople: 2,
    totalPrice: 5000,
    currency: Currency.SAR,
    status: BookingStatus.CONFIRMED,
    bookingDate: new Date('2024-01-15'),
    tripDate: new Date('2024-03-05'),
    specialRequests: 'First time desert camping',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'booking-005',
    bookingReference: 'WJ-2024-MNO345',
    tripId: 'trip-001',
    guideId: 'guide-001',
    touristId: 'tourist-002',
    bookingType: BookingType.TRIP,
    numberOfPeople: 1,
    totalPrice: 850,
    currency: Currency.SAR,
    status: BookingStatus.CANCELLED,
    bookingDate: new Date('2024-01-05'),
    tripDate: new Date('2024-02-08'),
    cancellationReason: 'Change of travel plans',
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-08'),
  },
];

/**
 * Sample custom guide bookings - mutable for service operations
 */
export let mockCustomGuideBookings: CustomGuideBooking[] = [
  {
    id: 'custom-booking-001',
    bookingReference: 'WJ-2024-CG0001',
    guideId: 'guide-001',
    touristId: 'tourist-001',
    startDateTime: new Date('2024-02-20T09:00:00'),
    endDateTime: new Date('2024-02-20T13:00:00'),
    hoursBooked: 4,
    hourlyRate: 250,
    totalPrice: 1150, // 4 * 250 + service fee + tax
    currency: Currency.SAR,
    location: 'Riyadh Historical District',
    requirements: 'Photography tour of old buildings',
    status: BookingStatus.CONFIRMED,
    createdAt: new Date('2024-01-18'),
    updatedAt: new Date('2024-01-18'),
  },
  {
    id: 'custom-booking-002',
    bookingReference: 'WJ-2024-CG0002',
    guideId: 'guide-002',
    touristId: 'tourist-003',
    startDateTime: new Date('2024-02-25T17:00:00'),
    endDateTime: new Date('2024-02-25T21:00:00'),
    hoursBooked: 4,
    hourlyRate: 200,
    totalPrice: 920,
    currency: Currency.SAR,
    location: 'Jeddah Food District',
    requirements: 'Private food tour for local cuisines',
    status: BookingStatus.PENDING,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
  },
];

/**
 * Get all mock bookings
 */
export function getMockBookings(): Booking[] {
  return [...mockBookings];
}

/**
 * Get a booking by ID
 */
export function getMockBookingById(id: string): Booking | undefined {
  return mockBookings.find((booking) => booking.id === id);
}

/**
 * Get a booking by reference
 */
export function getMockBookingByReference(reference: string): Booking | undefined {
  return mockBookings.find(
    (booking) => booking.bookingReference.toLowerCase() === reference.toLowerCase()
  );
}

/**
 * Get bookings by tourist ID
 */
export function getMockBookingsByTourist(touristId: string): Booking[] {
  return mockBookings.filter((booking) => booking.touristId === touristId);
}

/**
 * Get bookings by trip ID
 */
export function getMockBookingsByTrip(tripId: string): Booking[] {
  return mockBookings.filter((booking) => booking.tripId === tripId);
}

/**
 * Add a new booking
 */
export function addMockBooking(booking: Booking): void {
  mockBookings.push(booking);
}

/**
 * Update a booking
 */
export function updateMockBooking(id: string, updates: Partial<Booking>): Booking | undefined {
  const index = mockBookings.findIndex((b) => b.id === id);
  if (index === -1) return undefined;
  mockBookings[index] = { ...mockBookings[index], ...updates, updatedAt: new Date() };
  return mockBookings[index];
}

/**
 * Get all custom guide bookings
 */
export function getMockCustomGuideBookings(): CustomGuideBooking[] {
  return [...mockCustomGuideBookings];
}

/**
 * Get custom guide booking by ID
 */
export function getMockCustomGuideBookingById(id: string): CustomGuideBooking | undefined {
  return mockCustomGuideBookings.find((booking) => booking.id === id);
}

/**
 * Get custom guide bookings by tourist
 */
export function getMockCustomGuideBookingsByTourist(touristId: string): CustomGuideBooking[] {
  return mockCustomGuideBookings.filter((booking) => booking.touristId === touristId);
}

/**
 * Get custom guide bookings by guide
 */
export function getMockCustomGuideBookingsByGuide(guideId: string): CustomGuideBooking[] {
  return mockCustomGuideBookings.filter((booking) => booking.guideId === guideId);
}

/**
 * Add a custom guide booking
 */
export function addMockCustomGuideBooking(booking: CustomGuideBooking): void {
  mockCustomGuideBookings.push(booking);
}

/**
 * Update a custom guide booking
 */
export function updateMockCustomGuideBooking(
  id: string,
  updates: Partial<CustomGuideBooking>
): CustomGuideBooking | undefined {
  const index = mockCustomGuideBookings.findIndex((b) => b.id === id);
  if (index === -1) return undefined;
  mockCustomGuideBookings[index] = {
    ...mockCustomGuideBookings[index],
    ...updates,
    updatedAt: new Date(),
  };
  return mockCustomGuideBookings[index];
}

/**
 * Reset mock bookings (for testing)
 */
export function resetMockBookings(): void {
  mockBookings = [
    {
      id: 'booking-001',
      bookingReference: 'WJ-2024-ABC123',
      tripId: 'trip-001',
      guideId: 'guide-001',
      touristId: 'tourist-001',
      bookingType: BookingType.TRIP,
      numberOfPeople: 2,
      totalPrice: 1700,
      currency: Currency.SAR,
      status: BookingStatus.CONFIRMED,
      bookingDate: new Date('2024-01-10'),
      tripDate: new Date('2024-02-15'),
      specialRequests: 'Vegetarian lunch please',
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-10'),
    },
  ];
  mockCustomGuideBookings = [];
}
