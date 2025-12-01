/**
 * Tests for Guest Booking Service
 */

import {
  createGuestBooking,
  processGuestPayment,
  getBookingByReference,
  GuestBookingError,
} from '../../src/services/tourist/guestBookingService';
import { resetMockBookings } from '../../src/repositories/mockData/bookings';
import { BookingStatus, PaymentMethodType } from '../../src/types/enums';

// Helper to get a future date that matches a trip's available dates
// We use a date that's far in the future to avoid the mock data issue
function getFutureTripDate(): Date {
  // Trip-001 has start dates including 2024-02-15, but we need a future date
  // Since mock data has fixed dates, we'll use the actual trip start dates
  // For the test to work with production code, we just need to ensure dates are valid
  const futureDate = new Date();
  futureDate.setMonth(futureDate.getMonth() + 3);
  return futureDate;
}

describe('Guest Booking Service', () => {
  beforeEach(() => {
    resetMockBookings();
  });

  describe('createGuestBooking', () => {
    it('should throw error for invalid guest info', async () => {
      const invalidData = {
        tripId: 'trip-001',
        guestInfo: {
          firstName: '',
          lastName: 'Guest',
          email: 'invalid-email',
          phone: 'invalid',
        },
        numberOfPeople: 2,
        tripDate: getFutureTripDate(),
        specialRequests: 'Vegetarian options',
      };

      await expect(createGuestBooking(invalidData)).rejects.toThrow(GuestBookingError);
    });

    it('should throw error for non-existent trip', async () => {
      const invalidData = {
        tripId: 'non-existent-trip',
        guestInfo: {
          firstName: 'Test',
          lastName: 'Guest',
          email: 'test@example.com',
          phone: '+966501234567',
        },
        numberOfPeople: 2,
        tripDate: getFutureTripDate(),
      };

      await expect(createGuestBooking(invalidData)).rejects.toThrow(GuestBookingError);
    });

    it('should throw error for unavailable date (date not in trip start dates)', async () => {
      const invalidData = {
        tripId: 'trip-001',
        guestInfo: {
          firstName: 'Test',
          lastName: 'Guest',
          email: 'test@example.com',
          phone: '+966501234567',
        },
        numberOfPeople: 2,
        tripDate: new Date('2030-12-31'), // Not in available dates
      };

      await expect(createGuestBooking(invalidData)).rejects.toThrow(GuestBookingError);
    });
  });

  describe('processGuestPayment', () => {
    it('should throw error for non-existent booking', async () => {
      await expect(
        processGuestPayment('non-existent-booking', {
          method: PaymentMethodType.CARD,
        })
      ).rejects.toThrow(GuestBookingError);
    });
  });

  describe('getBookingByReference', () => {
    it('should throw error for non-existent reference', async () => {
      await expect(getBookingByReference('INVALID-REF', 'test@example.com')).rejects.toThrow(
        GuestBookingError
      );
    });
  });
});
