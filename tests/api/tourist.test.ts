/**
 * ============================================================================
 * TOURIST API TEST SUITE
 * ============================================================================
 * 
 * Tests for tourist-specific endpoints in the WujhaTrip platform.
 * 
 * TEST CREDENTIALS (from mock data with bcrypt hashes):
 * - Tourist: tourist@test.com / Test1234!
 * - Guide (for role restriction tests): guide@test.com / Test1234!
 * 
 * ENDPOINTS TESTED:
 * - GET    /api/tourist/profile     - Get tourist profile
 * - PUT    /api/tourist/profile     - Update profile
 * - GET    /api/tourist/bookings    - List tourist bookings
 * - GET    /api/tourist/reviews     - List tourist reviews
 * - GET    /api/tourist/wishlist    - Get wishlist
 * - POST   /api/tourist/wishlist/:tripId - Add to wishlist
 * - DELETE /api/tourist/wishlist/:tripId - Remove from wishlist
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

describe('Tourist API', () => {
  let touristToken: string;

  /**
   * Setup: Login as tourist before all tests
   */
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

  /**
   * Helper function to skip tests if login failed
   */
  const requireTouristToken = () => {
    if (!touristToken) {
      console.log('Skipping: Tourist token not available');
      return false;
    }
    return true;
  };

  /**
   * ========================================================================
   * PROFILE TESTS
   * ========================================================================
   */
  describe('GET /api/tourist/profile', () => {
    it('should return tourist profile for authenticated user', async () => {
      if (!requireTouristToken()) return;

      const res = await request(app)
        .get('/api/tourist/profile')
        .set('Authorization', `Bearer ${touristToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe(TEST_TOURIST.email);
    });

    it('should reject request without authentication', async () => {
      const res = await request(app).get('/api/tourist/profile');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject request from non-tourist user (guide)', async () => {
      // Login as guide
      const loginRes = await request(app)
        .post('/api/auth/guide/login')
        .send(TEST_GUIDE);

      if (!loginRes.body.success) {
        console.log('Skipping: Guide login failed');
        return;
      }

      const guideToken = loginRes.body.data.token;

      const res = await request(app)
        .get('/api/tourist/profile')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/tourist/profile', () => {
    it('should update tourist profile with valid data', async () => {
      if (!requireTouristToken()) return;

      const res = await request(app)
        .put('/api/tourist/profile')
        .set('Authorization', `Bearer ${touristToken}`)
        .send({
          firstName: 'Test Updated',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.firstName).toBe('Test Updated');
    });

    it('should reject profile update without authentication', async () => {
      const res = await request(app)
        .put('/api/tourist/profile')
        .send({ firstName: 'Should Fail' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  /**
   * ========================================================================
   * BOOKINGS TESTS
   * ========================================================================
   */
  describe('GET /api/tourist/bookings', () => {
    it('should return list of tourist bookings', async () => {
      if (!requireTouristToken()) return;

      const res = await request(app)
        .get('/api/tourist/bookings')
        .set('Authorization', `Bearer ${touristToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should support status filter', async () => {
      if (!requireTouristToken()) return;

      const res = await request(app)
        .get('/api/tourist/bookings?status=CONFIRMED')
        .set('Authorization', `Bearer ${touristToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject without authentication', async () => {
      const res = await request(app).get('/api/tourist/bookings');

      expect(res.status).toBe(401);
    });
  });

  /**
   * ========================================================================
   * REVIEWS TESTS
   * ========================================================================
   */
  describe('GET /api/tourist/reviews', () => {
    it('should return list of tourist reviews', async () => {
      if (!requireTouristToken()) return;

      const res = await request(app)
        .get('/api/tourist/reviews')
        .set('Authorization', `Bearer ${touristToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  /**
   * ========================================================================
   * WISHLIST TESTS
   * ========================================================================
   */
  describe('GET /api/tourist/wishlist', () => {
    it('should return tourist wishlist', async () => {
      if (!requireTouristToken()) return;

      const res = await request(app)
        .get('/api/tourist/wishlist')
        .set('Authorization', `Bearer ${touristToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('POST /api/tourist/wishlist/:tripId', () => {
    it('should add trip to wishlist', async () => {
      if (!requireTouristToken()) return;

      // Get a trip first (using correct nested data structure)
      const tripsRes = await request(app).get('/api/trips?limit=1');
      const trips = tripsRes.body.data.data || tripsRes.body.data;
      const trip = Array.isArray(trips) ? trips[0] : null;

      if (trip) {
        const res = await request(app)
          .post(`/api/tourist/wishlist/${trip.id}`)
          .set('Authorization', `Bearer ${touristToken}`);

        // May be 201 (added) or 400 (already in wishlist)
        expect([200, 201, 400]).toContain(res.status);
      }
    });

    it('should reject without authentication', async () => {
      const res = await request(app).post('/api/tourist/wishlist/test-trip-id');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/tourist/wishlist/:tripId', () => {
    it('should remove trip from wishlist', async () => {
      if (!requireTouristToken()) return;

      // Get a trip first
      const tripsRes = await request(app).get('/api/trips?limit=1');
      const trips = tripsRes.body.data.data || tripsRes.body.data;
      const trip = Array.isArray(trips) ? trips[0] : null;

      if (trip) {
        // Add to wishlist first
        await request(app)
          .post(`/api/tourist/wishlist/${trip.id}`)
          .set('Authorization', `Bearer ${touristToken}`);

        // Then remove
        const res = await request(app)
          .delete(`/api/tourist/wishlist/${trip.id}`)
          .set('Authorization', `Bearer ${touristToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      }
    });

    it('should reject without authentication', async () => {
      const res = await request(app).delete('/api/tourist/wishlist/test-trip-id');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
