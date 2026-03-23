/**
 * Tests for Guide Trip Management Service
 */

import {
  createTrip,
  updateTrip,
  deleteTrip,
  saveTripAsDraft,
  publishTrip,
  unpublishTrip,
  getMyTrips,
  getTripDetails,
  getDraftTrips,
  getPublishedTrips,
  getTripStats,
  TripManagementError,
} from '../../src/services/guide/tripManagementService';
import { resetMockGuides } from '../../src/repositories/mockData/guides';
import { TripStatus, Currency } from '../../src/types/enums';
import { mockTrips } from '../../src/repositories/mockData/trips';

describe('Guide Trip Management Service', () => {
  beforeEach(() => {
    resetMockGuides();
    // Reset trips to initial state by removing any trips added in tests
    // Keep only the initial 10 trips (trip-001 through trip-010)
    const initialTripIds = [
      'trip-001', 'trip-002', 'trip-003', 'trip-004', 'trip-005',
      'trip-006', 'trip-007', 'trip-008', 'trip-009', 'trip-010'
    ];
    // Properly filter to avoid undefined holes in the array
    const filteredTrips = mockTrips.filter(trip => trip && initialTripIds.includes(trip.id));
    mockTrips.splice(0, mockTrips.length, ...filteredTrips);
  });

  describe('createTrip', () => {
    const validTripData = {
      title: 'Test Trip',
      description: 'A test trip description',
      destination: 'Riyadh',
      durationHours: 4,
      maxParticipants: 10,
      price: 500,
      includedServices: ['Guide', 'Transportation'],
      excludedServices: ['Lunch'],
      meetingPoint: {
        name: 'Test Meeting Point',
        address: '123 Test Street',
      },
      categories: ['City Tour'],
    };

    it('should create a new trip successfully', async () => {
      const trip = await createTrip('guide-001', validTripData);

      expect(trip).toBeDefined();
      expect(trip.title).toBe('Test Trip');
      expect(trip.guideId).toBe('guide-001');
      expect(trip.status).toBe(TripStatus.PUBLISHED);
      expect(trip.price).toBe(500);
      expect(trip.currency).toBe(Currency.SAR);
    });

    it('should throw error for non-existent guide', async () => {
      await expect(createTrip('non-existent-guide', validTripData)).rejects.toThrow(
        TripManagementError
      );
    });

    it('should throw error for invalid trip data', async () => {
      const invalidData = {
        ...validTripData,
        title: '', // Empty title
      };

      await expect(createTrip('guide-001', invalidData)).rejects.toThrow(TripManagementError);
    });
  });

  describe('saveTripAsDraft', () => {
    const draftTripData = {
      title: 'Draft Trip',
      description: 'A draft trip',
      destination: 'Jeddah',
      durationHours: 3,
      maxParticipants: 5,
      price: 300,
      includedServices: ['Guide'],
      excludedServices: [],
      meetingPoint: {
        name: 'Draft Meeting Point',
        address: '456 Draft Street',
      },
    };

    it('should save trip as draft', async () => {
      const trip = await saveTripAsDraft('guide-001', draftTripData);

      expect(trip).toBeDefined();
      expect(trip.status).toBe(TripStatus.DRAFT);
      expect(trip.title).toBe('Draft Trip');
    });
  });

  describe('publishTrip', () => {
    it('should publish a draft trip', async () => {
      // First create a draft
      const draftTrip = await saveTripAsDraft('guide-001', {
        title: 'Publishable Trip',
        description: 'A trip to publish',
        destination: 'AlUla',
        durationHours: 5,
        maxParticipants: 8,
        price: 600,
        includedServices: ['Guide'],
        excludedServices: [],
        meetingPoint: {
          name: 'Publishing Point',
          address: '789 Publish Street',
        },
      });

      const published = await publishTrip('guide-001', draftTrip.id);

      expect(published.status).toBe(TripStatus.PUBLISHED);
    });

    it('should throw error for non-existent trip', async () => {
      await expect(publishTrip('guide-001', 'non-existent-trip')).rejects.toThrow(
        TripManagementError
      );
    });

    it('should throw error when trying to publish another guides trip', async () => {
      // trip-001 belongs to guide-001
      await expect(publishTrip('guide-002', 'trip-001')).rejects.toThrow(TripManagementError);
    });
  });

  describe('getMyTrips', () => {
    it('should return trips for a guide', async () => {
      const trips = await getMyTrips('guide-001');

      expect(trips.length).toBeGreaterThan(0);
      trips.forEach((trip) => {
        expect(trip.guideId).toBe('guide-001');
      });
    });

    it('should support filtering by status', async () => {
      const trips = await getMyTrips('guide-001', { status: TripStatus.PUBLISHED });

      trips.forEach((trip) => {
        expect(trip.status).toBe(TripStatus.PUBLISHED);
      });
    });

    it('should support pagination', async () => {
      const page1 = await getMyTrips('guide-001', { page: 1, limit: 2 });
      const page2 = await getMyTrips('guide-001', { page: 2, limit: 2 });

      expect(page1.length).toBeLessThanOrEqual(2);
      // If there are enough trips, page2 should have different trips
    });
  });

  describe('getTripDetails', () => {
    it('should return trip details with guide info', async () => {
      const details = await getTripDetails('guide-001', 'trip-001');

      expect(details).toBeDefined();
      expect(details.id).toBe('trip-001');
      expect(details.guide).toBeDefined();
      expect(details.guide.id).toBe('guide-001');
    });

    it('should throw error for unauthorized access', async () => {
      // trip-001 belongs to guide-001, not guide-002
      await expect(getTripDetails('guide-002', 'trip-001')).rejects.toThrow(TripManagementError);
    });
  });

  describe('getDraftTrips', () => {
    it('should return only draft trips', async () => {
      // First create a draft
      await saveTripAsDraft('guide-001', {
        title: 'My Draft',
        description: 'A draft',
        destination: 'Neom',
        durationHours: 2,
        maxParticipants: 4,
        price: 200,
        includedServices: [],
        excludedServices: [],
        meetingPoint: {
          name: 'Draft Point',
          address: 'Draft Address',
        },
      });

      const drafts = await getDraftTrips('guide-001');

      drafts.forEach((trip) => {
        expect(trip.status).toBe(TripStatus.DRAFT);
        expect(trip.guideId).toBe('guide-001');
      });
    });
  });

  describe('getPublishedTrips', () => {
    it('should return only published trips', async () => {
      const published = await getPublishedTrips('guide-001');

      published.forEach((trip) => {
        expect(trip.status).toBe(TripStatus.PUBLISHED);
        expect(trip.guideId).toBe('guide-001');
      });
    });
  });

  describe('getTripStats', () => {
    it('should return trip statistics', async () => {
      const stats = await getTripStats('guide-001', 'trip-001');

      expect(stats).toBeDefined();
      expect(stats.tripId).toBe('trip-001');
      expect(typeof stats.totalBookings).toBe('number');
      expect(typeof stats.completedBookings).toBe('number');
      expect(typeof stats.totalRevenue).toBe('number');
      expect(typeof stats.averageRating).toBe('number');
    });

    it('should throw error for unauthorized access', async () => {
      await expect(getTripStats('guide-002', 'trip-001')).rejects.toThrow(TripManagementError);
    });
  });

  describe('updateTrip', () => {
    it('should update trip successfully', async () => {
      const updated = await updateTrip('guide-001', 'trip-001', {
        title: 'Updated Title',
        price: 999,
      });

      expect(updated.title).toBe('Updated Title');
      expect(updated.price).toBe(999);
    });

    it('should throw error for unauthorized update', async () => {
      await expect(
        updateTrip('guide-002', 'trip-001', { title: 'Unauthorized' })
      ).rejects.toThrow(TripManagementError);
    });
  });
});
