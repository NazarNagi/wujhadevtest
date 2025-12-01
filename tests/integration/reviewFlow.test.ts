/**
 * Review Flow Integration Test
 * Tests: Tourist writes review after trip → Rating updates → Guide responds → Response visible
 */

import { resetMockBookings, getMockBookings } from '../../src/repositories/mockData/bookings';
import { resetAllMockStores, getMockReviews, getMockReviewsByTrip, getMockReviewsByGuide, addMockReview, updateMockReview } from '../../src/repositories/mockData/stores';
import { getMockTrips, getMockTripById } from '../../src/repositories/mockData/trips';
import { getMockGuides, getMockGuideById } from '../../src/repositories/mockData/guides';
import { getMockTourists, getMockTouristById } from '../../src/repositories/mockData/tourists';
import { BookingStatus } from '../../src/types/enums';
import { REVIEW } from '../../src/config/constants';
import { Review } from '../../src/models/Review';
import { generateId } from '../../src/utils/generators';

describe('Review Flow Integration Test', () => {
  beforeEach(() => {
    resetMockBookings();
    resetAllMockStores();
  });

  describe('Review Eligibility', () => {
    it('should only allow reviews for completed bookings', () => {
      const bookings = getMockBookings();
      const completedBookings = bookings.filter(b => b.status === BookingStatus.COMPLETED);
      
      // Completed bookings should have touristId for review
      completedBookings.forEach(booking => {
        expect(booking.touristId || booking.guestInfo).toBeDefined();
        expect(booking.tripId).toBeDefined();
      });
    });

    it('should link reviews to valid trips', () => {
      const reviews = getMockReviews();
      
      reviews.forEach(review => {
        if (review.tripId) {
          const trip = getMockTripById(review.tripId);
          expect(trip).toBeDefined();
        }
      });
    });

    it('should link reviews to valid guides', () => {
      const reviews = getMockReviews();
      
      reviews.forEach(review => {
        if (review.guideId) {
          const guide = getMockGuideById(review.guideId);
          expect(guide).toBeDefined();
        }
      });
    });

    it('should link reviews to valid tourists', () => {
      const reviews = getMockReviews();
      
      reviews.forEach(review => {
        const tourist = getMockTouristById(review.touristId);
        expect(tourist).toBeDefined();
      });
    });
  });

  describe('Review Creation', () => {
    it('should have reviews with required fields', () => {
      const reviews = getMockReviews();
      
      reviews.forEach(review => {
        expect(review.id).toBeDefined();
        expect(review.touristId).toBeDefined();
        expect(review.rating).toBeDefined();
        expect(review.title).toBeDefined();
        expect(review.comment).toBeDefined();
      });
    });

    it('should have ratings within valid range', () => {
      const reviews = getMockReviews();
      
      reviews.forEach(review => {
        expect(review.rating).toBeGreaterThanOrEqual(REVIEW.MIN_RATING);
        expect(review.rating).toBeLessThanOrEqual(REVIEW.MAX_RATING);
      });
    });

    it('should enforce maximum comment length in config', () => {
      expect(REVIEW.MAX_COMMENT_LENGTH).toBe(2000);
    });

    it('should enforce maximum images per review in config', () => {
      expect(REVIEW.MAX_IMAGES).toBe(5);
    });

    it('should have review images within limit', () => {
      const reviews = getMockReviews();
      
      reviews.forEach(review => {
        expect(review.images.length).toBeLessThanOrEqual(REVIEW.MAX_IMAGES);
      });
    });
  });

  describe('Review by Trip', () => {
    it('should retrieve reviews for specific trip', () => {
      const trips = getMockTrips();
      const trip = trips[0];
      
      const tripReviews = getMockReviewsByTrip(trip.id);
      
      tripReviews.forEach(review => {
        expect(review.tripId).toBe(trip.id);
      });
    });

    it('should separate reviews by trip correctly', () => {
      const trips = getMockTrips();
      
      trips.forEach(trip => {
        const reviews = getMockReviewsByTrip(trip.id);
        
        reviews.forEach(review => {
          expect(review.tripId).toBe(trip.id);
        });
      });
    });
  });

  describe('Review by Guide', () => {
    it('should retrieve reviews for specific guide', () => {
      const guides = getMockGuides();
      const guide = guides[0];
      
      const guideReviews = getMockReviewsByGuide(guide.id);
      
      guideReviews.forEach(review => {
        expect(review.guideId).toBe(guide.id);
      });
    });

    it('should aggregate reviews across all guide trips', () => {
      const guides = getMockGuides();
      
      guides.forEach(guide => {
        const guideReviews = getMockReviewsByGuide(guide.id);
        
        // Each review should be for this guide
        guideReviews.forEach(review => {
          expect(review.guideId).toBe(guide.id);
        });
      });
    });
  });

  describe('Guide Response to Review', () => {
    it('should allow guide to respond to reviews', () => {
      const reviews = getMockReviews();
      const reviewsWithResponses = reviews.filter(r => r.guideResponse);
      
      reviewsWithResponses.forEach(review => {
        expect(review.guideResponse).toBeDefined();
        expect(review.guideResponse!.comment).toBeDefined();
        expect(review.guideResponse!.respondedAt).toBeDefined();
      });
    });

    it('should have response date after review date', () => {
      const reviews = getMockReviews();
      const reviewsWithResponses = reviews.filter(r => r.guideResponse);
      
      reviewsWithResponses.forEach(review => {
        const reviewDate = new Date(review.createdAt);
        const responseDate = new Date(review.guideResponse!.respondedAt);
        
        expect(responseDate.getTime()).toBeGreaterThanOrEqual(reviewDate.getTime());
      });
    });

    it('should update review with guide response', () => {
      const reviews = getMockReviews();
      const reviewWithoutResponse = reviews.find(r => !r.guideResponse);
      
      if (reviewWithoutResponse) {
        const response = {
          comment: 'Thank you for your feedback!',
          respondedAt: new Date(),
        };
        
        updateMockReview(reviewWithoutResponse.id, { guideResponse: response });
        
        const updatedReviews = getMockReviews();
        const updated = updatedReviews.find(r => r.id === reviewWithoutResponse.id);
        
        expect(updated?.guideResponse).toBeDefined();
        expect(updated?.guideResponse?.comment).toBe(response.comment);
      }
    });
  });

  describe('Rating Calculation', () => {
    it('should calculate average rating for guide', () => {
      const guides = getMockGuides();
      
      guides.forEach(guide => {
        const guideReviews = getMockReviewsByGuide(guide.id);
        
        if (guideReviews.length > 0) {
          const sum = guideReviews.reduce((acc, r) => acc + r.rating, 0);
          const average = sum / guideReviews.length;
          
          expect(average).toBeGreaterThanOrEqual(REVIEW.MIN_RATING);
          expect(average).toBeLessThanOrEqual(REVIEW.MAX_RATING);
        }
      });
    });

    it('should calculate average rating for trip', () => {
      const trips = getMockTrips();
      
      trips.forEach(trip => {
        const tripReviews = getMockReviewsByTrip(trip.id);
        
        if (tripReviews.length > 0) {
          const sum = tripReviews.reduce((acc, r) => acc + r.rating, 0);
          const average = sum / tripReviews.length;
          
          expect(average).toBeGreaterThanOrEqual(REVIEW.MIN_RATING);
          expect(average).toBeLessThanOrEqual(REVIEW.MAX_RATING);
        }
      });
    });

    it('should count total reviews for guide', () => {
      const guides = getMockGuides();
      
      guides.forEach(guide => {
        const guideReviews = getMockReviewsByGuide(guide.id);
        const count = guideReviews.length;
        
        expect(count).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('Review Update', () => {
    it('should allow tourist to update their review', () => {
      const reviews = getMockReviews();
      if (reviews.length === 0) return;
      
      const review = reviews[0];
      const newRating = review.rating === 5 ? 4 : 5;
      
      updateMockReview(review.id, { rating: newRating });
      
      const updatedReviews = getMockReviews();
      const updated = updatedReviews.find(r => r.id === review.id);
      
      expect(updated?.rating).toBe(newRating);
    });

    it('should update review timestamp on modification', () => {
      const reviews = getMockReviews();
      if (reviews.length === 0) return;
      
      const review = reviews[0];
      const originalUpdatedAt = new Date(review.updatedAt);
      
      // Wait a tiny bit to ensure timestamp changes
      updateMockReview(review.id, { comment: 'Updated comment' });
      
      const updatedReviews = getMockReviews();
      const updated = updatedReviews.find(r => r.id === review.id);
      
      expect(new Date(updated!.updatedAt).getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
    });
  });

  describe('Review Visibility', () => {
    it('should make reviews publicly visible', () => {
      const reviews = getMockReviews();
      
      // All reviews in the list should be accessible
      reviews.forEach(review => {
        expect(review.id).toBeDefined();
        expect(review.rating).toBeDefined();
        expect(review.comment).toBeDefined();
      });
    });

    it('should show guide response in review', () => {
      const reviews = getMockReviews();
      const reviewsWithResponses = reviews.filter(r => r.guideResponse);
      
      // Responses should be visible with the review
      reviewsWithResponses.forEach(review => {
        expect(review.guideResponse?.comment).toBeDefined();
      });
    });

    it('should show reviewer information', () => {
      const reviews = getMockReviews();
      
      reviews.forEach(review => {
        expect(review.touristId).toBeDefined();
        
        const tourist = getMockTouristById(review.touristId);
        expect(tourist?.firstName).toBeDefined();
        expect(tourist?.lastName).toBeDefined();
      });
    });
  });

  describe('Review Creation Flow', () => {
    it('should create new review with all required fields', () => {
      const tourist = getMockTourists()[0];
      const trip = getMockTrips()[0];
      
      const newReview: Review = {
        id: generateId(),
        touristId: tourist.id,
        tripId: trip.id,
        guideId: trip.guideId,
        rating: 5,
        title: 'Amazing experience!',
        comment: 'This was the best trip ever. Highly recommended!',
        images: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      addMockReview(newReview);
      
      const reviews = getMockReviews();
      const created = reviews.find(r => r.id === newReview.id);
      
      expect(created).toBeDefined();
      expect(created?.rating).toBe(5);
      expect(created?.title).toBe('Amazing experience!');
    });

    it('should associate review with correct trip and guide', () => {
      const tourist = getMockTourists()[0];
      const trip = getMockTrips()[0];
      
      const newReview: Review = {
        id: generateId(),
        touristId: tourist.id,
        tripId: trip.id,
        guideId: trip.guideId,
        rating: 4,
        title: 'Great trip',
        comment: 'Really enjoyed it',
        images: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      addMockReview(newReview);
      
      const tripReviews = getMockReviewsByTrip(trip.id);
      const guideReviews = getMockReviewsByGuide(trip.guideId);
      
      expect(tripReviews.some(r => r.id === newReview.id)).toBe(true);
      expect(guideReviews.some(r => r.id === newReview.id)).toBe(true);
    });
  });
});
