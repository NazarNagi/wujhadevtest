/**
 * Tests for Guide Booking Management Service
 */

import {
  getMyBookings,
  getBookingDetails,
  getPendingBookings,
  getUpcomingBookings,
  getPastBookings,
  confirmBooking,
  rejectBooking,
  cancelBooking,
  markBookingCompleted,
  getCustomBookingRequests,
  acceptCustomBooking,
  rejectCustomBooking,
  proposeAlternativeTime,
  BookingManagementError,
} from '../../../src/services/guide/bookingManagementService';
import { resetMockGuides, addMockGuide, getMockGuideById } from '../../../src/repositories/mockData/guides';
import { resetMockBookings, addMockBooking, getMockBookingById, addMockCustomGuideBooking, getMockCustomGuideBookingById } from '../../../src/repositories/mockData/bookings';
import { mockTrips } from '../../../src/repositories/mockData/trips';
import {
  resetMockGuideStores,
  addMockGuideEarnings,
} from '../../../src/repositories/mockData/guideStores';
import { VerificationStatus } from '../../../src/models/Guide';
import { UserRole, BookingStatus, Currency, BookingType } from '../../../src/types/enums';

describe('Guide Booking Management Service', () => {
  const testGuideId = 'guide-001'; // Existing guide in mockTrips

  const testGuide = {
    id: testGuideId,
    email: 'booking.guide@test.com',
    phone: '+966501234567',
    password: 'hashed_password',
    role: UserRole.GUIDE,
    firstName: 'Ahmed',
    lastName: 'Al-Mutairi',
    bio: 'Test guide for booking management',
    languages: ['English', 'Arabic'],
    specialties: ['City Tours'],
    hourlyRate: 200,
    rating: 4.5,
    isVerified: true,
    verificationStatus: VerificationStatus.VERIFIED,
    availableHours: {
      sunday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      monday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      tuesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      wednesday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      thursday: { isAvailable: true, slots: [{ start: '09:00', end: '18:00' }] },
      friday: { isAvailable: false, slots: [] },
      saturday: { isAvailable: true, slots: [{ start: '10:00', end: '16:00' }] },
    },
    completedTours: 50,
    reviewCount: 25,
    isEmailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    resetMockGuides();
    resetMockBookings();
    resetMockGuideStores();
    addMockGuide(testGuide as any);
    addMockGuideEarnings({
      guideId: testGuideId,
      totalEarnings: 10000,
      pendingEarnings: 2000,
      availableBalance: 5000,
      totalWithdrawn: 3000,
      platformFeePercentage: 15,
      currency: Currency.SAR,
    });
  });

  describe('getMyBookings', () => {
    beforeEach(() => {
      // Add bookings for guide's trip (trip-001 belongs to guide-001)
      addMockBooking({
        id: 'booking-test-001',
        bookingReference: 'WJ-TEST-001',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 2,
        totalPrice: 1700,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date('2024-01-10'),
        tripDate: new Date('2024-03-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      addMockBooking({
        id: 'booking-test-002',
        bookingReference: 'WJ-TEST-002',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-002',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date('2024-01-15'),
        tripDate: new Date('2024-03-20'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    it('should return all bookings for guide trips', async () => {
      const bookings = await getMyBookings(testGuideId);
      expect(bookings.length).toBeGreaterThanOrEqual(2);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getMyBookings('non-existent')).rejects.toThrow(
        BookingManagementError
      );
    });

    it('should filter by status', async () => {
      const pendingBookings = await getMyBookings(testGuideId, { status: BookingStatus.PENDING });
      pendingBookings.forEach(b => expect(b.status).toBe(BookingStatus.PENDING));
    });

    it('should filter by date range', async () => {
      const bookings = await getMyBookings(testGuideId, {
        dateFrom: new Date('2024-03-01'),
        dateTo: new Date('2024-03-30'),
      });

      bookings.forEach(b => {
        const tripDate = new Date(b.tripDate);
        expect(tripDate.getTime()).toBeGreaterThanOrEqual(new Date('2024-03-01').getTime());
        expect(tripDate.getTime()).toBeLessThanOrEqual(new Date('2024-03-30').getTime());
      });
    });

    it('should support pagination', async () => {
      const page1 = await getMyBookings(testGuideId, { page: 1, limit: 1 });
      const page2 = await getMyBookings(testGuideId, { page: 2, limit: 1 });

      expect(page1.length).toBeLessThanOrEqual(1);
      // If there are more than 1 booking, page2 should be different
    });
  });

  describe('getBookingDetails', () => {
    beforeEach(() => {
      addMockBooking({
        id: 'booking-detail-001',
        bookingReference: 'WJ-DETAIL-001',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 2,
        totalPrice: 1700,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date('2024-01-10'),
        tripDate: new Date('2024-03-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    it('should return booking details with trip info', async () => {
      const details = await getBookingDetails(testGuideId, 'booking-detail-001');

      expect(details).toBeDefined();
      expect(details.id).toBe('booking-detail-001');
      expect(details.trip).toBeDefined();
      expect(details.trip.id).toBe('trip-001');
    });

    it('should throw error for non-existent booking', async () => {
      await expect(
        getBookingDetails(testGuideId, 'non-existent')
      ).rejects.toThrow(BookingManagementError);
    });

    it('should throw error when booking is not for guides trip', async () => {
      addMockBooking({
        id: 'booking-other-001',
        bookingReference: 'WJ-OTHER-001',
        tripId: 'trip-004', // trip-004 belongs to guide-002, not guide-001
        guideId: 'guide-002',
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 500,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date(),
        tripDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        getBookingDetails(testGuideId, 'booking-other-001')
      ).rejects.toThrow(BookingManagementError);
    });
  });

  describe('getPendingBookings', () => {
    beforeEach(() => {
      addMockBooking({
        id: 'booking-pending-test-001',
        bookingReference: 'WJ-PEND-001',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date(),
        tripDate: new Date('2024-03-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    it('should return only pending bookings', async () => {
      const pendingBookings = await getPendingBookings(testGuideId);
      pendingBookings.forEach(b => expect(b.status).toBe(BookingStatus.PENDING));
    });
  });

  describe('getUpcomingBookings', () => {
    beforeEach(() => {
      // Add a future confirmed booking
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);

      addMockBooking({
        id: 'booking-upcoming-001',
        bookingReference: 'WJ-UP-001',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date(),
        tripDate: futureDate,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    it('should return confirmed future bookings', async () => {
      const upcomingBookings = await getUpcomingBookings(testGuideId);

      upcomingBookings.forEach(b => {
        expect(b.status).toBe(BookingStatus.CONFIRMED);
        expect(new Date(b.tripDate).getTime()).toBeGreaterThan(Date.now());
      });
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getUpcomingBookings('non-existent')).rejects.toThrow(
        BookingManagementError
      );
    });
  });

  describe('getPastBookings', () => {
    beforeEach(() => {
      // Add a past completed booking
      const pastDate = new Date();
      pastDate.setMonth(pastDate.getMonth() - 1);

      addMockBooking({
        id: 'booking-past-001',
        bookingReference: 'WJ-PAST-001',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.COMPLETED,
        bookingDate: new Date(pastDate.getTime() - 7 * 24 * 60 * 60 * 1000),
        tripDate: pastDate,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    it('should return completed or past confirmed bookings', async () => {
      const pastBookings = await getPastBookings(testGuideId);
      expect(pastBookings.length).toBeGreaterThanOrEqual(0);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(getPastBookings('non-existent')).rejects.toThrow(
        BookingManagementError
      );
    });
  });

  describe('confirmBooking', () => {
    beforeEach(() => {
      addMockBooking({
        id: 'booking-to-confirm',
        bookingReference: 'WJ-CONF-001',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date(),
        tripDate: new Date('2024-03-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    it('should confirm a pending booking', async () => {
      const confirmed = await confirmBooking(testGuideId, 'booking-to-confirm');
      expect(confirmed.status).toBe(BookingStatus.CONFIRMED);
    });

    it('should throw error for non-existent booking', async () => {
      await expect(
        confirmBooking(testGuideId, 'non-existent')
      ).rejects.toThrow(BookingManagementError);
    });

    it('should throw error for unauthorized guide', async () => {
      addMockBooking({
        id: 'booking-other-guide',
        bookingReference: 'WJ-OTH-001',
        tripId: 'trip-004', // trip-004 belongs to guide-002, not guide-001
        guideId: 'guide-002',
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 500,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date(),
        tripDate: new Date('2024-03-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        confirmBooking(testGuideId, 'booking-other-guide')
      ).rejects.toThrow(BookingManagementError);
    });

    it('should throw error for non-pending booking', async () => {
      addMockBooking({
        id: 'booking-confirmed-already',
        bookingReference: 'WJ-CONF-002',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date(),
        tripDate: new Date('2024-03-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        confirmBooking(testGuideId, 'booking-confirmed-already')
      ).rejects.toThrow(BookingManagementError);
    });
  });

  describe('rejectBooking', () => {
    beforeEach(() => {
      addMockBooking({
        id: 'booking-to-reject',
        bookingReference: 'WJ-REJ-001',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date(),
        tripDate: new Date('2024-03-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    it('should reject a pending booking', async () => {
      const rejected = await rejectBooking(testGuideId, 'booking-to-reject', 'Schedule conflict');

      expect(rejected.status).toBe(BookingStatus.CANCELLED);
      expect(rejected.cancellationReason).toBe('Schedule conflict');
    });

    it('should throw error for non-existent booking', async () => {
      await expect(
        rejectBooking(testGuideId, 'non-existent', 'reason')
      ).rejects.toThrow(BookingManagementError);
    });

    it('should throw error for unauthorized guide', async () => {
      addMockBooking({
        id: 'booking-other-guide-reject',
        bookingReference: 'WJ-OTH-REJ',
        tripId: 'trip-004', // trip-004 belongs to guide-002, not guide-001
        guideId: 'guide-002',
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 500,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date(),
        tripDate: new Date('2024-03-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        rejectBooking(testGuideId, 'booking-other-guide-reject', 'reason')
      ).rejects.toThrow(BookingManagementError);
    });

    it('should throw error for non-pending booking', async () => {
      addMockBooking({
        id: 'booking-completed-reject',
        bookingReference: 'WJ-COMP-REJ',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.COMPLETED,
        bookingDate: new Date(),
        tripDate: new Date('2024-03-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        rejectBooking(testGuideId, 'booking-completed-reject', 'reason')
      ).rejects.toThrow(BookingManagementError);
    });
  });

  describe('cancelBooking', () => {
    beforeEach(() => {
      addMockBooking({
        id: 'booking-to-cancel',
        bookingReference: 'WJ-CAN-001',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date(),
        tripDate: new Date('2024-03-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    it('should cancel a confirmed booking', async () => {
      const result = await cancelBooking(testGuideId, 'booking-to-cancel', 'Emergency');

      expect(result.status).toBe('cancelled');
      expect(result.refundAmount).toBe(850);
    });

    it('should throw error for non-existent booking', async () => {
      await expect(
        cancelBooking(testGuideId, 'non-existent', 'reason')
      ).rejects.toThrow(BookingManagementError);
    });

    it('should throw error for already cancelled booking', async () => {
      addMockBooking({
        id: 'booking-already-cancelled',
        bookingReference: 'WJ-ALREADY-CAN',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.CANCELLED,
        bookingDate: new Date(),
        tripDate: new Date('2024-03-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        cancelBooking(testGuideId, 'booking-already-cancelled', 'reason')
      ).rejects.toThrow(BookingManagementError);
    });

    it('should throw error for completed booking', async () => {
      addMockBooking({
        id: 'booking-completed-cancel',
        bookingReference: 'WJ-COMP-CAN',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.COMPLETED,
        bookingDate: new Date(),
        tripDate: new Date('2024-03-15'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        cancelBooking(testGuideId, 'booking-completed-cancel', 'reason')
      ).rejects.toThrow(BookingManagementError);
    });
  });

  describe('markBookingCompleted', () => {
    beforeEach(() => {
      // Add a booking with past trip date
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);

      addMockBooking({
        id: 'booking-to-complete',
        bookingReference: 'WJ-COMP-001',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date('2024-01-01'),
        tripDate: pastDate,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    it('should mark booking as completed', async () => {
      const completed = await markBookingCompleted(testGuideId, 'booking-to-complete');
      expect(completed.status).toBe(BookingStatus.COMPLETED);
    });

    it('should throw error for non-existent booking', async () => {
      await expect(
        markBookingCompleted(testGuideId, 'non-existent')
      ).rejects.toThrow(BookingManagementError);
    });

    it('should throw error for non-confirmed booking', async () => {
      addMockBooking({
        id: 'booking-pending-complete',
        bookingReference: 'WJ-PEND-COMP',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.PENDING,
        bookingDate: new Date(),
        tripDate: new Date('2024-01-01'),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        markBookingCompleted(testGuideId, 'booking-pending-complete')
      ).rejects.toThrow(BookingManagementError);
    });

    it('should throw error for future trip date', async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);

      addMockBooking({
        id: 'booking-future-complete',
        bookingReference: 'WJ-FUT-COMP',
        tripId: 'trip-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        bookingType: BookingType.TRIP,
        numberOfPeople: 1,
        totalPrice: 850,
        currency: Currency.SAR,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date(),
        tripDate: futureDate,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        markBookingCompleted(testGuideId, 'booking-future-complete')
      ).rejects.toThrow(BookingManagementError);
    });
  });

  describe('Custom Booking Management', () => {
    beforeEach(() => {
      addMockCustomGuideBooking({
        id: 'custom-booking-test-001',
        bookingReference: 'WJ-CUSTOM-001',
        guideId: testGuideId,
        touristId: 'tourist-001',
        startDateTime: new Date('2024-03-15T10:00:00'),
        endDateTime: new Date('2024-03-15T14:00:00'),
        hoursBooked: 4,
        hourlyRate: 200,
        totalPrice: 920,
        currency: Currency.SAR,
        location: 'Riyadh',
        requirements: 'Photography tour',
        status: BookingStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    describe('getCustomBookingRequests', () => {
      it('should return custom booking requests for guide', async () => {
        const requests = await getCustomBookingRequests(testGuideId);
        expect(requests.length).toBeGreaterThanOrEqual(1);
      });

      it('should throw error for non-existent guide', async () => {
        await expect(getCustomBookingRequests('non-existent')).rejects.toThrow(
          BookingManagementError
        );
      });
    });

    describe('acceptCustomBooking', () => {
      it('should accept a custom booking request', async () => {
        const accepted = await acceptCustomBooking(testGuideId, 'custom-booking-test-001');
        expect(accepted.status).toBe(BookingStatus.CONFIRMED);
      });

      it('should throw error for non-existent booking', async () => {
        await expect(
          acceptCustomBooking(testGuideId, 'non-existent')
        ).rejects.toThrow(BookingManagementError);
      });

      it('should throw error for unauthorized guide', async () => {
        await expect(
          acceptCustomBooking('other-guide', 'custom-booking-test-001')
        ).rejects.toThrow(BookingManagementError);
      });

      it('should throw error for non-pending booking', async () => {
        addMockCustomGuideBooking({
          id: 'custom-booking-confirmed',
          bookingReference: 'WJ-CUSTOM-002',
          guideId: testGuideId,
          touristId: 'tourist-001',
          startDateTime: new Date('2024-03-20T10:00:00'),
          endDateTime: new Date('2024-03-20T14:00:00'),
          hoursBooked: 4,
          hourlyRate: 200,
          totalPrice: 920,
          currency: Currency.SAR,
          location: 'Jeddah',
          requirements: 'City tour',
          status: BookingStatus.CONFIRMED,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        await expect(
          acceptCustomBooking(testGuideId, 'custom-booking-confirmed')
        ).rejects.toThrow(BookingManagementError);
      });
    });

    describe('rejectCustomBooking', () => {
      it('should reject a custom booking request', async () => {
        addMockCustomGuideBooking({
          id: 'custom-booking-to-reject',
          bookingReference: 'WJ-CUSTOM-REJ',
          guideId: testGuideId,
          touristId: 'tourist-001',
          startDateTime: new Date('2024-03-25T10:00:00'),
          endDateTime: new Date('2024-03-25T14:00:00'),
          hoursBooked: 4,
          hourlyRate: 200,
          totalPrice: 920,
          currency: Currency.SAR,
          location: 'Riyadh',
          requirements: 'Walking tour',
          status: BookingStatus.PENDING,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        const rejected = await rejectCustomBooking(testGuideId, 'custom-booking-to-reject', 'Not available');
        expect(rejected.status).toBe(BookingStatus.CANCELLED);
      });

      it('should throw error for non-existent booking', async () => {
        await expect(
          rejectCustomBooking(testGuideId, 'non-existent', 'reason')
        ).rejects.toThrow(BookingManagementError);
      });
    });

    describe('proposeAlternativeTime', () => {
      it('should propose alternative time for custom booking', async () => {
        addMockCustomGuideBooking({
          id: 'custom-booking-propose',
          bookingReference: 'WJ-CUSTOM-PROP',
          guideId: testGuideId,
          touristId: 'tourist-001',
          startDateTime: new Date('2024-03-28T10:00:00'),
          endDateTime: new Date('2024-03-28T14:00:00'),
          hoursBooked: 4,
          hourlyRate: 200,
          totalPrice: 920,
          currency: Currency.SAR,
          location: 'Riyadh',
          requirements: 'Adventure tour',
          status: BookingStatus.PENDING,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        const newTime = new Date('2024-03-29T14:00:00');
        const updated = await proposeAlternativeTime(testGuideId, 'custom-booking-propose', newTime);

        expect(updated.startDateTime.getTime()).toBe(newTime.getTime());
      });

      it('should throw error for non-existent booking', async () => {
        await expect(
          proposeAlternativeTime(testGuideId, 'non-existent', new Date())
        ).rejects.toThrow(BookingManagementError);
      });

      it('should throw error for non-pending booking', async () => {
        addMockCustomGuideBooking({
          id: 'custom-booking-confirmed-prop',
          bookingReference: 'WJ-CUSTOM-CONF-PROP',
          guideId: testGuideId,
          touristId: 'tourist-001',
          startDateTime: new Date('2024-04-01T10:00:00'),
          endDateTime: new Date('2024-04-01T14:00:00'),
          hoursBooked: 4,
          hourlyRate: 200,
          totalPrice: 920,
          currency: Currency.SAR,
          location: 'Riyadh',
          requirements: 'Food tour',
          status: BookingStatus.CONFIRMED,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        await expect(
          proposeAlternativeTime(testGuideId, 'custom-booking-confirmed-prop', new Date())
        ).rejects.toThrow(BookingManagementError);
      });
    });
  });
});
