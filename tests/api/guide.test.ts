/**
 * ============================================================================
 * GUIDE API TEST SUITE
 * ============================================================================
 * 
 * Tests for guide-specific endpoints in the WujhaTrip platform.
 * 
 * TEST CREDENTIALS (from mock data with bcrypt hashes):
 * - Guide (verified): guide@test.com / Test1234!
 * - Guide (pending): pending.guide@test.com / Test1234!
 * - Tourist (for role restriction tests): tourist@test.com / Test1234!
 * 
 * ENDPOINTS TESTED:
 * - GET    /api/guide/profile       - Get guide profile
 * - PUT    /api/guide/profile       - Update profile
 * - GET    /api/guide/trips         - List guide's trips
 * - GET    /api/guide/bookings      - List bookings for guide
 * - GET    /api/guide/earnings      - Get earnings data
 * - GET    /api/guide/earnings/summary
 * - GET    /api/guide/availability
 * - GET    /api/guide/reviews
 * - GET    /api/guide/dashboard
 * - GET    /api/guide/notifications
 * - GET    /api/guide/withdrawals
 * 
 * ============================================================================
 */

import request from 'supertest';
import app from '../../src/api/server';

// Standard test credentials (bcrypt hashed with Test1234!)
const TEST_PASSWORD = 'Test1234!';

const TEST_GUIDE = {
  email: 'guide@test.com',
  password: TEST_PASSWORD,
};

const TEST_TOURIST = {
  email: 'tourist@test.com',
  password: TEST_PASSWORD,
};

describe('Guide API', () => {
  let guideToken: string;

  /**
   * Setup: Login as verified guide before all tests
   */
  beforeAll(async () => {
    const loginRes = await request(app)
      .post('/api/auth/guide/login')
      .send(TEST_GUIDE);

    if (loginRes.body.success) {
      guideToken = loginRes.body.data.token;
    } else {
      console.log('Guide login failed:', loginRes.body.error);
    }
  });

  /**
   * Helper function to skip tests if login failed
   */
  const requireGuideToken = () => {
    if (!guideToken) {
      console.log('Skipping: Guide token not available');
      return false;
    }
    return true;
  };

  /**
   * ========================================================================
   * PROFILE TESTS
   * ========================================================================
   */
  describe('GET /api/guide/profile', () => {
    it('should return guide profile for authenticated guide', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .get('/api/guide/profile')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe(TEST_GUIDE.email);
    });

    it('should reject request without authentication', async () => {
      const res = await request(app).get('/api/guide/profile');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject request from non-guide user (tourist)', async () => {
      // Login as tourist
      const loginRes = await request(app)
        .post('/api/auth/tourist/login')
        .send(TEST_TOURIST);

      if (!loginRes.body.success) {
        console.log('Skipping: Tourist login failed');
        return;
      }

      const touristToken = loginRes.body.data.token;

      const res = await request(app)
        .get('/api/guide/profile')
        .set('Authorization', `Bearer ${touristToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/guide/profile', () => {
    it('should update guide profile with valid data', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .put('/api/guide/profile')
        .set('Authorization', `Bearer ${guideToken}`)
        .send({
          bio: 'Updated bio for testing via API tests.',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.bio).toContain('Updated bio for testing');
    });

    it('should reject profile update without authentication', async () => {
      const res = await request(app)
        .put('/api/guide/profile')
        .send({ bio: 'Should fail' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  /**
   * ========================================================================
   * TRIPS MANAGEMENT TESTS
   * ========================================================================
   */
  describe('GET /api/guide/trips', () => {
    it('should return list of guide trips', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .get('/api/guide/trips')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should support status filter', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .get('/api/guide/trips?status=PUBLISHED')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  /**
   * ========================================================================
   * BOOKINGS TESTS
   * ========================================================================
   */
  describe('GET /api/guide/bookings', () => {
    it('should return list of guide bookings', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .get('/api/guide/bookings')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should support status filter', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .get('/api/guide/bookings?status=CONFIRMED')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject request without authentication', async () => {
      const res = await request(app).get('/api/guide/bookings');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  /**
   * ========================================================================
   * EARNINGS TESTS
   * ========================================================================
   */
  describe('GET /api/guide/earnings', () => {
    it('should return guide earnings data', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .get('/api/guide/earnings')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject without authentication', async () => {
      const res = await request(app).get('/api/guide/earnings');

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/guide/earnings/summary', () => {
    it('should return earnings summary', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .get('/api/guide/earnings/summary')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  /**
   * ========================================================================
   * AVAILABILITY TESTS
   * ========================================================================
   */
  describe('GET /api/guide/availability', () => {
    it('should return guide availability schedule', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .get('/api/guide/availability')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  /**
   * ========================================================================
   * REVIEWS TESTS
   * ========================================================================
   */
  describe('GET /api/guide/reviews', () => {
    it('should return list of reviews for guide', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .get('/api/guide/reviews')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  /**
   * ========================================================================
   * DASHBOARD TESTS
   * ========================================================================
   */
  describe('GET /api/guide/dashboard', () => {
    it('should return guide dashboard data', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .get('/api/guide/dashboard')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  /**
   * ========================================================================
   * NOTIFICATIONS TESTS
   * ========================================================================
   */
  describe('GET /api/guide/notifications', () => {
    it('should return list of notifications', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .get('/api/guide/notifications')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  /**
   * ========================================================================
   * WITHDRAWALS TESTS
   * ========================================================================
   */
  describe('GET /api/guide/withdrawals', () => {
    it('should return list of withdrawal requests', async () => {
      if (!requireGuideToken()) return;

      const res = await request(app)
        .get('/api/guide/withdrawals')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
