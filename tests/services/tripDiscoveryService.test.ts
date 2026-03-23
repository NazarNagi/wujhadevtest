/**
 * Tests for Trip Discovery Service
 */

import {
  searchTrips,
  getTripDetails,
  getTripsByDestination,
  getTripsByGuide,
  getPopularTrips,
  getUpcomingTrips,
  getAvailableDestinations,
  TripDiscoveryError,
} from '../../src/services/tourist/tripDiscoveryService';
import { TripStatus } from '../../src/types/enums';
import { resetMockTrips } from '../../src/repositories/mockData/trips';

describe('Trip Discovery Service', () => {
  beforeEach(() => {
    resetMockTrips();
  });

  describe('searchTrips', () => {
    it('should return all published trips when no filters are provided', async () => {
      const result = await searchTrips({});

      expect(result.data).toBeDefined();
      expect(result.data.length).toBeGreaterThan(0);
      expect(result.data.every((trip) => trip.status === TripStatus.PUBLISHED)).toBe(true);
      expect(result.total).toBeGreaterThan(0);
      expect(result.page).toBe(1);
    });

    it('should filter trips by destination', async () => {
      const result = await searchTrips({ destination: 'Riyadh' });

      expect(result.data.every((trip) => trip.destination === 'Riyadh')).toBe(true);
    });

    it('should filter trips by price range', async () => {
      const result = await searchTrips({ priceMin: 300, priceMax: 500 });

      expect(result.data.every((trip) => trip.price >= 300 && trip.price <= 500)).toBe(true);
    });

    it('should filter trips by text query', async () => {
      const result = await searchTrips({ query: 'AlUla' });

      expect(result.data.length).toBeGreaterThan(0);
      expect(
        result.data.some(
          (trip) =>
            trip.title.toLowerCase().includes('alula') ||
            trip.description.toLowerCase().includes('alula') ||
            trip.destination.toLowerCase().includes('alula')
        )
      ).toBe(true);
    });

    it('should support pagination', async () => {
      const page1 = await searchTrips({ page: 1, limit: 2 });
      const page2 = await searchTrips({ page: 2, limit: 2 });

      expect(page1.data.length).toBeLessThanOrEqual(2);
      expect(page2.page).toBe(2);
      expect(page1.totalPages).toBeGreaterThanOrEqual(1);
    });

    it('should filter trips by rating', async () => {
      const result = await searchTrips({ rating: 4.7 });

      expect(result.data.every((trip) => trip.rating >= 4.7)).toBe(true);
    });
  });

  describe('getTripDetails', () => {
    it('should return trip details with guide info', async () => {
      const details = await getTripDetails('trip-001');

      expect(details).toBeDefined();
      expect(details.id).toBe('trip-001');
      expect(details.guide).toBeDefined();
      expect(details.guide.firstName).toBeDefined();
      expect(details.guide.lastName).toBeDefined();
    });

    it('should throw error for non-existent trip', async () => {
      await expect(getTripDetails('non-existent-trip')).rejects.toThrow(TripDiscoveryError);
    });
  });

  describe('getTripsByDestination', () => {
    it('should return trips for a specific destination', async () => {
      const trips = await getTripsByDestination('Riyadh');

      expect(trips.length).toBeGreaterThan(0);
      expect(trips.every((trip) => trip.destination === 'Riyadh')).toBe(true);
    });

    it('should return empty array for non-existent destination', async () => {
      const trips = await getTripsByDestination('NonExistentCity');

      expect(trips.length).toBe(0);
    });
  });

  describe('getTripsByGuide', () => {
    it('should return trips for a specific guide', async () => {
      const trips = await getTripsByGuide('guide-001');

      expect(trips.length).toBeGreaterThan(0);
      expect(trips.every((trip) => trip.guideId === 'guide-001')).toBe(true);
    });
  });

  describe('getPopularTrips', () => {
    it('should return trips sorted by rating', async () => {
      const trips = await getPopularTrips(5);

      expect(trips.length).toBeLessThanOrEqual(5);
      // Verify trips are sorted by rating (descending)
      for (let i = 0; i < trips.length - 1; i++) {
        expect(trips[i].rating).toBeGreaterThanOrEqual(trips[i + 1].rating);
      }
    });
  });

  describe('getUpcomingTrips', () => {
    it('should return trips with future start dates', async () => {
      const trips = await getUpcomingTrips(5);

      expect(trips.length).toBeLessThanOrEqual(5);
      const now = new Date();
      trips.forEach((trip) => {
        expect(trip.startDates.some((date) => new Date(date) > now)).toBe(true);
      });
    });
  });

  describe('getAvailableDestinations', () => {
    it('should return unique destinations', async () => {
      const destinations = await getAvailableDestinations();

      expect(destinations.length).toBeGreaterThan(0);
      // Check for uniqueness
      expect(new Set(destinations).size).toBe(destinations.length);
    });
  });
});
