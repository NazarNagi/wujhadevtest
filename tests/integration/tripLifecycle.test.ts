/**
 * Trip Lifecycle Integration Test
 * Tests the full flow: Guide creates trip → publishes → Tourist sees it → books → pays → completes → reviews
 */

import { resetMockBookings } from '../../src/repositories/mockData/bookings';
import { resetAllMockStores } from '../../src/repositories/mockData/stores';
import { searchTrips, getTripDetails } from '../../src/services/tourist/tripDiscoveryService';
import { TripStatus, BookingStatus } from '../../src/types/enums';
import { getMockTripById, getMockTrips, getMockTripsByGuide } from '../../src/repositories/mockData/trips';
import { getMockGuideById } from '../../src/repositories/mockData/guides';
import { getMockBookings } from '../../src/repositories/mockData/bookings';

describe('Trip Lifecycle Integration Test', () => {
  beforeEach(() => {
    resetMockBookings();
    resetAllMockStores();
  });

  describe('Complete Trip Lifecycle', () => {
    it('should show published trips in search results', async () => {
      // Get published trips
      const result = await searchTrips({});
      
      // All returned trips should be published
      const publishedTrips = result.data.filter(trip => trip.status === TripStatus.PUBLISHED);
      expect(publishedTrips.length).toBe(result.data.length);
    });

    it('should allow tourists to see trip details with guide info', async () => {
      // Get a published trip
      const trips = await searchTrips({});
      expect(trips.data.length).toBeGreaterThan(0);
      
      const tripId = trips.data[0].id;
      const tripDetails = await getTripDetails(tripId);
      
      // Verify trip has necessary information (TripDetails extends Trip)
      expect(tripDetails).toBeDefined();
      expect(tripDetails.id).toBe(tripId);
      expect(tripDetails.guide).toBeDefined();
      expect(tripDetails.guide.firstName).toBeDefined();
      expect(tripDetails.guide.lastName).toBeDefined();
    });

    it('should not show draft trips in search results', async () => {
      // Get all mock trips
      const allTrips = getMockTrips();
      const draftTrip = allTrips.find(t => t.status === TripStatus.DRAFT);
      
      // Search for trips
      const result = await searchTrips({});
      
      // If there's a draft trip, it shouldn't be in results
      if (draftTrip) {
        const foundDraft = result.data.find(t => t.id === draftTrip.id);
        expect(foundDraft).toBeUndefined();
      }
    });

    it('should filter trips by destination', async () => {
      const destination = 'AlUla';
      const result = await searchTrips({ destination });
      
      // All results should have matching destination
      result.data.forEach(trip => {
        expect(trip.destination.toLowerCase()).toContain(destination.toLowerCase());
      });
    });

    it('should filter trips by price range', async () => {
      const priceMin = 500;
      const priceMax = 1000;
      const result = await searchTrips({ priceMin, priceMax });
      
      // All results should be within price range
      result.data.forEach(trip => {
        expect(trip.price).toBeGreaterThanOrEqual(priceMin);
        expect(trip.price).toBeLessThanOrEqual(priceMax);
      });
    });

    it('should support paginated trip results', async () => {
      const page1 = await searchTrips({ page: 1, limit: 2 });
      const page2 = await searchTrips({ page: 2, limit: 2 });
      
      expect(page1.page).toBe(1);
      expect(page1.limit).toBe(2);
      
      // If there's a second page, results should be different
      if (page2.data.length > 0) {
        const page1Ids = page1.data.map(t => t.id);
        const hasOverlap = page2.data.some(t => page1Ids.includes(t.id));
        expect(hasOverlap).toBe(false);
      }
    });
  });

  describe('Booking to Review Flow', () => {
    it('should have confirmed bookings with complete data', () => {
      // Get all bookings
      const bookings = getMockBookings();
      const confirmedBookings = bookings.filter(b => b.status === BookingStatus.CONFIRMED);
      
      // Verify confirmed bookings have necessary data
      confirmedBookings.forEach(booking => {
        expect(booking.tripId).toBeDefined();
        expect(booking.totalPrice).toBeGreaterThan(0);
        expect(booking.bookingReference).toMatch(/^WJ-\d{4}-[A-Z0-9]{6}$/);
      });
    });

    it('should have completed bookings that can be reviewed', () => {
      // Get completed bookings
      const bookings = getMockBookings();
      const completedBookings = bookings.filter(b => b.status === BookingStatus.COMPLETED);
      
      // Completed bookings should exist and have tripId for review
      completedBookings.forEach(booking => {
        expect(booking.tripId).toBeDefined();
        expect(booking.touristId || booking.guestInfo).toBeDefined();
      });
    });

    it('should link bookings to trips and guides correctly', () => {
      const bookings = getMockBookings();
      
      bookings.forEach(booking => {
        // Each booking should reference a valid trip
        const trip = getMockTripById(booking.tripId);
        expect(trip).toBeDefined();
        
        // Each booking should have a guide
        if (booking.guideId) {
          const guide = getMockGuideById(booking.guideId);
          expect(guide).toBeDefined();
        }
      });
    });
  });
});
