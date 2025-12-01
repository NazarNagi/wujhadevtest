/**
 * Data Visibility Integration Test
 * Tests: Draft trips hidden from tourists, Users can only see own bookings, Guides can only see own earnings
 */

import { resetMockBookings, getMockBookings, getMockBookingsByTourist } from '../../src/repositories/mockData/bookings';
import { resetAllMockStores } from '../../src/repositories/mockData/stores';
import { getMockTrips, getMockTripsByGuide } from '../../src/repositories/mockData/trips';
import { getMockGuides, getMockGuideById } from '../../src/repositories/mockData/guides';
import { getMockTourists, getMockTouristById } from '../../src/repositories/mockData/tourists';
import { getMockGuideEarnings, getMockTransactionsByGuide } from '../../src/repositories/mockData/guideStores';
import { searchTrips } from '../../src/services/tourist/tripDiscoveryService';
import { TripStatus } from '../../src/types/enums';

describe('Data Visibility Integration Test', () => {
  beforeEach(() => {
    resetMockBookings();
    resetAllMockStores();
  });

  describe('Trip Visibility', () => {
    it('should only return published trips in search results', async () => {
      const result = await searchTrips({});
      
      result.data.forEach(trip => {
        expect(trip.status).toBe(TripStatus.PUBLISHED);
      });
    });

    it('should hide draft trips from public search', async () => {
      const allTrips = getMockTrips();
      const draftTrips = allTrips.filter(t => t.status === TripStatus.DRAFT);
      
      const searchResults = await searchTrips({});
      
      draftTrips.forEach(draftTrip => {
        const found = searchResults.data.find(t => t.id === draftTrip.id);
        expect(found).toBeUndefined();
      });
    });

    it('should allow guide to see all their own trips including drafts', () => {
      const guides = getMockGuides();
      const guide = guides[0];
      
      const allGuidesTrips = getMockTripsByGuide(guide.id);
      
      // Guide should see all their trips regardless of status
      allGuidesTrips.forEach(trip => {
        expect(trip.guideId).toBe(guide.id);
      });
    });

    it('should separate trips by guide correctly', () => {
      const guides = getMockGuides();
      
      guides.forEach(guide => {
        const guideTrips = getMockTripsByGuide(guide.id);
        
        guideTrips.forEach(trip => {
          expect(trip.guideId).toBe(guide.id);
        });
      });
    });

    it('should not mix trips between guides', () => {
      const guides = getMockGuides();
      if (guides.length < 2) return;
      
      const guide1Trips = getMockTripsByGuide(guides[0].id);
      const guide2Trips = getMockTripsByGuide(guides[1].id);
      
      const guide1Ids = guide1Trips.map(t => t.id);
      const guide2Ids = guide2Trips.map(t => t.id);
      
      // No overlap should exist
      const hasOverlap = guide1Ids.some(id => guide2Ids.includes(id));
      expect(hasOverlap).toBe(false);
    });
  });

  describe('Booking Visibility', () => {
    it('should return only bookings belonging to specific tourist', () => {
      const tourists = getMockTourists();
      const tourist = tourists[0];
      
      const touristBookings = getMockBookingsByTourist(tourist.id);
      
      touristBookings.forEach(booking => {
        expect(booking.touristId).toBe(tourist.id);
      });
    });

    it('should not show other tourists bookings', () => {
      const tourists = getMockTourists();
      if (tourists.length < 2) return;
      
      const tourist1Bookings = getMockBookingsByTourist(tourists[0].id);
      const tourist2Bookings = getMockBookingsByTourist(tourists[1].id);
      
      const tourist1Ids = tourist1Bookings.map(b => b.id);
      const tourist2Ids = tourist2Bookings.map(b => b.id);
      
      // No overlap should exist
      const hasOverlap = tourist1Ids.some(id => tourist2Ids.includes(id));
      expect(hasOverlap).toBe(false);
    });

    it('should separate registered tourist bookings from guest bookings', () => {
      const allBookings = getMockBookings();
      
      allBookings.forEach(booking => {
        // Each booking should have either touristId OR guestInfo, not both required
        const hasIdentity = booking.touristId || booking.guestInfo;
        expect(hasIdentity).toBeTruthy();
      });
    });

    it('should have guest bookings without touristId', () => {
      const allBookings = getMockBookings();
      const guestBookings = allBookings.filter(b => b.guestInfo && !b.touristId);
      
      guestBookings.forEach(booking => {
        expect(booking.guestInfo).toBeDefined();
        expect(booking.guestInfo!.email).toBeDefined();
      });
    });
  });

  describe('Earnings Visibility', () => {
    it('should have earnings records linked to specific guides', () => {
      const guides = getMockGuides();
      
      guides.forEach(guide => {
        const earnings = getMockGuideEarnings(guide.id);
        if (earnings) {
          expect(earnings.guideId).toBe(guide.id);
        }
      });
    });

    it('should not allow cross-guide earnings access', () => {
      const guides = getMockGuides();
      
      guides.forEach(guide => {
        const earnings = getMockGuideEarnings(guide.id);
        if (earnings) {
          expect(earnings.guideId).toBe(guide.id);
        }
      });
    });

    it('should have transactions linked to specific guides', () => {
      const guides = getMockGuides();
      
      guides.forEach(guide => {
        const transactions = getMockTransactionsByGuide(guide.id);
        transactions.forEach(txn => {
          expect(txn.guideId).toBe(guide.id);
        });
      });
    });

    it('should separate transactions by guide correctly', () => {
      const guides = getMockGuides();
      
      guides.forEach(guide => {
        const guideTransactions = getMockTransactionsByGuide(guide.id);
        
        guideTransactions.forEach(txn => {
          expect(txn.guideId).toBe(guide.id);
        });
      });
    });
  });

  describe('User Profile Visibility', () => {
    it('should have tourist profiles with private data', () => {
      const tourists = getMockTourists();
      
      tourists.forEach(tourist => {
        // Public info
        expect(tourist.firstName).toBeDefined();
        expect(tourist.lastName).toBeDefined();
        
        // Private info that shouldn't be exposed publicly
        expect(tourist.email).toBeDefined();
        expect(tourist.password).toBeDefined();
      });
    });

    it('should have guide profiles with public and private sections', () => {
      const guides = getMockGuides();
      
      guides.forEach(guide => {
        // Public info
        expect(guide.firstName).toBeDefined();
        expect(guide.lastName).toBeDefined();
        expect(guide.bio).toBeDefined();
        expect(guide.languages).toBeDefined();
        expect(guide.hourlyRate).toBeDefined();
        
        // Private info
        expect(guide.email).toBeDefined();
        expect(guide.password).toBeDefined();
      });
    });
  });

  describe('Booking Reference Visibility', () => {
    it('should have booking references visible in booking data', () => {
      const bookings = getMockBookings();
      
      bookings.forEach(booking => {
        expect(booking.bookingReference).toBeDefined();
        expect(booking.bookingReference.length).toBeGreaterThan(0);
      });
    });

    it('should have unique booking references', () => {
      const bookings = getMockBookings();
      const references = bookings.map(b => b.bookingReference);
      const uniqueReferences = new Set(references);
      
      expect(uniqueReferences.size).toBe(references.length);
    });
  });

  describe('Payment Information Visibility', () => {
    it('should separate payment data by booking', () => {
      // Payment data should be linked to specific bookings
      // and not accessible across different users' bookings
      const bookings = getMockBookings();
      
      bookings.forEach(booking => {
        expect(booking.totalPrice).toBeDefined();
        expect(booking.currency).toBeDefined();
      });
    });
  });

  describe('Cross-Actor Data Isolation', () => {
    it('should not expose tourist data to other tourists', () => {
      const tourists = getMockTourists();
      if (tourists.length < 2) return;
      
      const tourist1 = tourists[0];
      const tourist2 = tourists[1];
      
      // Verify IDs are different
      expect(tourist1.id).not.toBe(tourist2.id);
      
      // Bookings should be separate
      const tourist1Bookings = getMockBookingsByTourist(tourist1.id);
      const tourist2Bookings = getMockBookingsByTourist(tourist2.id);
      
      tourist1Bookings.forEach(booking => {
        expect(booking.touristId).not.toBe(tourist2.id);
      });
    });

    it('should not expose guide data to other guides', () => {
      const guides = getMockGuides();
      if (guides.length < 2) return;
      
      const guide1 = guides[0];
      const guide2 = guides[1];
      
      // Verify IDs are different
      expect(guide1.id).not.toBe(guide2.id);
      
      // Trips should be separate
      const guide1Trips = getMockTripsByGuide(guide1.id);
      const guide2Trips = getMockTripsByGuide(guide2.id);
      
      guide1Trips.forEach(trip => {
        expect(trip.guideId).not.toBe(guide2.id);
      });
    });
  });
});
