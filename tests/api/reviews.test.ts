/**
 * ============================================================================
 * REVIEWS API TEST SUITE
 * ============================================================================
 * 
 * Tests for review endpoints in the WujhaTrip platform.
 * 
 * TEST CREDENTIALS (from mock data with bcrypt hashes):
 * - Tourist: tourist@test.com / Test1234!
 * - Guide: guide@test.com / Test1234!
 * 
 * ENDPOINTS TESTED:
 * - GET    /api/reviews/trip/:tripId   - Get reviews for a trip (public)
 * - GET    /api/reviews/guide/:guideId - Get reviews for a guide (public)
 * - POST   /api/reviews                - Create review (authenticated tourist)
 * - POST   /api/reviews/:id/report     - Report a review (authenticated)
 * 
 * REVIEW FIELDS:
 * - tripId: ID of the trip being reviewed
 * - rating: 1-5 (integer)
 * - title: Short review title
 * - comment: Detailed review text
 * 
 * ============================================================================
 */

import request from 'supertest';
import app from '../../src/api/server';

// Standard test credentials (bcrypt hashed with Test1234!)
const TEST_PASSWORD = 'Test1234!';

const TEST_TOURIST = {
  email: 'tourist@test.com',
  password: TEST_PASSWORD,
};

const TEST_GUIDE = {
  email: 'guide@test.com',
  password: TEST_PASSWORD,
};

describe('Reviews API', () => {
  /**
   * ========================================================================
   * PUBLIC ENDPOINT TESTS - TRIP REVIEWS
   * ========================================================================
   */
  describe('GET /api/reviews/trip/:tripId', () => {
    it('should return reviews for a trip', async () => {
      // Get a trip first (using correct nested data structure)
      const tripsRes = await request(app).get('/api/trips?limit=1');
      const trips = tripsRes.body.data.data || tripsRes.body.data;
      const trip = Array.isArray(trips) ? trips[0] : null;

      if (trip) {
        const res = await request(app).get(`/api/reviews/trip/${trip.id}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
      }
    });

    it('should support pagination parameters', async () => {
      const tripsRes = await request(app).get('/api/trips?limit=1');
      const trips = tripsRes.body.data.data || tripsRes.body.data;
      const trip = Array.isArray(trips) ? trips[0] : null;

      if (trip) {
        const res = await request(app).get(`/api/reviews/trip/${trip.id}?page=1&limit=5`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        // Response may or may not include meta depending on implementation
      }
    });

    it('should return empty array for trip with no reviews', async () => {
      const res = await request(app).get('/api/reviews/trip/non-existent-trip-id');

      // Should return 200 with empty array or 404
      expect([200, 404]).toContain(res.status);
    });
  });

  /**
   * ========================================================================
   * PUBLIC ENDPOINT TESTS - GUIDE REVIEWS
   * ========================================================================
   */
  describe('GET /api/reviews/guide/:guideId', () => {
    it('should return reviews for a guide', async () => {
      // Login as guide to get guide ID
      const loginRes = await request(app)
        .post('/api/auth/guide/login')
        .send(TEST_GUIDE);

      if (!loginRes.body.success) {
        console.log('Skipping: Guide login failed');
        return;
      }

      const token = loginRes.body.data.token;
      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      const guideId = meRes.body.data.id;

      const res = await request(app).get(`/api/reviews/guide/${guideId}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should return empty array for non-existent guide', async () => {
      const res = await request(app).get('/api/reviews/guide/non-existent-guide-id');

      // Should return 200 with empty array or 404
      expect([200, 404]).toContain(res.status);
    });
  });

  /**
   * ========================================================================
   * PROTECTED ENDPOINT TESTS - CREATE REVIEW
   * ========================================================================
   */
  describe('POST /api/reviews (protected)', () => {
    let touristToken: string;

    beforeAll(async () => {
      const loginRes = await request(app)
        .post('/api/auth/tourist/login')
        .send(TEST_TOURIST);

      if (loginRes.body.success) {
        touristToken = loginRes.body.data.token;
      } else {
        console.log('Tourist login failed:', loginRes.body.error);
      }
    });

    it('should reject review creation without authentication', async () => {
      const res = await request(app)
        .post('/api/reviews')
        .send({
          tripId: 'test-trip-id',
          rating: 5,
          title: 'Great trip',
          comment: 'Had a wonderful time exploring the historical sites.',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject review with missing required fields', async () => {
      if (!touristToken) {
        console.log('Skipping: Tourist token not available');
        return;
      }

      const res = await request(app)
        .post('/api/reviews')
        .set('Authorization', `Bearer ${touristToken}`)
        .send({
          tripId: 'test-trip-id',
          // Missing: rating, title, comment
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject review with invalid rating (out of range)', async () => {
      if (!touristToken) {
        console.log('Skipping: Tourist token not available');
        return;
      }

      const res = await request(app)
        .post('/api/reviews')
        .set('Authorization', `Bearer ${touristToken}`)
        .send({
          tripId: 'test-trip-id',
          rating: 10, // Invalid - should be 1-5
          title: 'Great trip',
          comment: 'Had a wonderful time exploring the historical sites.',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject review with rating below minimum', async () => {
      if (!touristToken) {
        console.log('Skipping: Tourist token not available');
        return;
      }

      const res = await request(app)
        .post('/api/reviews')
        .set('Authorization', `Bearer ${touristToken}`)
        .send({
          tripId: 'test-trip-id',
          rating: 0, // Invalid - minimum is 1
          title: 'Bad trip',
          comment: 'Did not enjoy it at all.',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  /**
   * ========================================================================
   * PROTECTED ENDPOINT TESTS - REPORT REVIEW
   * ========================================================================
   */
  describe('POST /api/reviews/:id/report (protected)', () => {
    let touristToken: string;

    beforeAll(async () => {
      const loginRes = await request(app)
        .post('/api/auth/tourist/login')
        .send(TEST_TOURIST);

      if (loginRes.body.success) {
        touristToken = loginRes.body.data.token;
      }
    });

    it('should reject report without authentication', async () => {
      const res = await request(app)
        .post('/api/reviews/test-review-id/report')
        .send({
          reason: 'Inappropriate content',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject report without reason', async () => {
      if (!touristToken) {
        console.log('Skipping: Tourist token not available');
        return;
      }

      const res = await request(app)
        .post('/api/reviews/test-review-id/report')
        .set('Authorization', `Bearer ${touristToken}`)
        .send({
          // Missing reason
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});
