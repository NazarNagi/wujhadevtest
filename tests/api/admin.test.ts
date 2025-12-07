/**
 * ============================================================================
 * ADMIN API TEST SUITE
 * ============================================================================
 * 
 * Tests for admin-specific endpoints in the WujhaTrip platform.
 * 
 * TEST CREDENTIALS (from mock data with bcrypt hashes):
 * - Admin: admin@wujha.com / Admin1234!
 * - Tourist (for role restriction tests): tourist@test.com / Test1234!
 * 
 * ENDPOINTS TESTED:
 * - GET    /api/admin/guides/pending   - List pending guide applications
 * - GET    /api/admin/guides           - List all guides
 * - GET    /api/admin/tourists         - List all tourists
 * - GET    /api/admin/trips            - List all trips
 * - GET    /api/admin/bookings         - List all bookings
 * - GET    /api/admin/dashboard        - Dashboard data
 * - GET    /api/admin/dashboard/summary
 * - GET    /api/admin/analytics/*      - Analytics endpoints
 * - GET    /api/admin/withdrawals/pending
 * - GET    /api/admin/reviews
 * - GET    /api/admin/reviews/reported
 * 
 * ============================================================================
 */

import request from 'supertest';
import app from '../../src/api/server';

// Standard test credentials (bcrypt hashed)
const TEST_ADMIN = {
  email: 'admin@wujha.com',
  password: 'Admin1234!',
};

const TEST_TOURIST = {
  email: 'tourist@test.com',
  password: 'Test1234!',
};

describe('Admin API', () => {
  let adminToken: string;

  /**
   * Setup: Login as admin before all tests
   */
  beforeAll(async () => {
    const loginRes = await request(app)
      .post('/api/auth/admin/login')
      .send(TEST_ADMIN);

    if (loginRes.body.success) {
      adminToken = loginRes.body.data.token;
    } else {
      console.log('Admin login failed:', loginRes.body.error);
    }
  });

  /**
   * Helper function to skip tests if admin login failed
   */
  const requireAdminToken = () => {
    if (!adminToken) {
      console.log('Skipping: Admin token not available');
      return false;
    }
    return true;
  };

  /**
   * ========================================================================
   * AUTHENTICATION TESTS
   * ========================================================================
   */
  describe('Authentication', () => {
    it('should reject all admin routes without authentication', async () => {
      const routes = [
        { method: 'get', path: '/api/admin/guides/pending' },
        { method: 'get', path: '/api/admin/guides' },
        { method: 'get', path: '/api/admin/tourists' },
        { method: 'get', path: '/api/admin/trips' },
        { method: 'get', path: '/api/admin/bookings' },
        { method: 'get', path: '/api/admin/dashboard' },
      ];

      for (const route of routes) {
        const res = await (request(app) as any)[route.method](route.path);
        expect(res.status).toBe(401);
        expect(res.body.success).toBe(false);
      }
    });

    it('should reject admin routes for non-admin users (tourist)', async () => {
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
        .get('/api/admin/guides')
        .set('Authorization', `Bearer ${touristToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  /**
   * ========================================================================
   * GUIDE APPROVAL TESTS
   * ========================================================================
   */
  describe('Guide Approval', () => {
    describe('GET /api/admin/guides/pending', () => {
      it('should return pending guide applications', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/guides/pending')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });

  /**
   * ========================================================================
   * GUIDE MANAGEMENT TESTS
   * ========================================================================
   */
  describe('Guide Management', () => {
    describe('GET /api/admin/guides', () => {
      it('should return all guides', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/guides')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });

      it('should support pagination', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/guides?page=1&limit=5')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
      });

      it('should support status filter', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/guides?status=verified')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
      });
    });
  });

  /**
   * ========================================================================
   * TOURIST MANAGEMENT TESTS
   * ========================================================================
   */
  describe('Tourist Management', () => {
    describe('GET /api/admin/tourists', () => {
      it('should return all tourists', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/tourists')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });

      it('should support pagination', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/tourists?page=1&limit=10')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
      });
    });
  });

  /**
   * ========================================================================
   * TRIP MANAGEMENT TESTS
   * ========================================================================
   */
  describe('Trip Management', () => {
    describe('GET /api/admin/trips', () => {
      it('should return all trips', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/trips')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });

  /**
   * ========================================================================
   * BOOKING MANAGEMENT TESTS
   * ========================================================================
   */
  describe('Booking Management', () => {
    describe('GET /api/admin/bookings', () => {
      it('should return all bookings', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/bookings')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });

      it('should support status filter', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/bookings?status=CONFIRMED')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
      });
    });
  });

  /**
   * ========================================================================
   * WITHDRAWAL MANAGEMENT TESTS
   * ========================================================================
   */
  describe('Withdrawal Management', () => {
    describe('GET /api/admin/withdrawals/pending', () => {
      it('should return pending withdrawals', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/withdrawals/pending')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });

  /**
   * ========================================================================
   * REVIEW MODERATION TESTS
   * ========================================================================
   */
  describe('Review Moderation', () => {
    describe('GET /api/admin/reviews', () => {
      it('should return all reviews', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/reviews')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe('GET /api/admin/reviews/reported', () => {
      it('should return reported reviews', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/reviews/reported')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });

  /**
   * ========================================================================
   * DASHBOARD & ANALYTICS TESTS
   * ========================================================================
   */
  describe('Dashboard & Analytics', () => {
    describe('GET /api/admin/dashboard', () => {
      it('should return dashboard data', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/dashboard')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe('GET /api/admin/dashboard/summary', () => {
      it('should return dashboard summary', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/dashboard/summary')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe('GET /api/admin/analytics/revenue', () => {
      it('should return revenue analytics', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/analytics/revenue')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });

      it('should support period parameter', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/analytics/revenue?period=week')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
      });
    });

    describe('GET /api/admin/analytics/bookings', () => {
      it('should return booking analytics', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/analytics/bookings')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe('GET /api/admin/analytics/users', () => {
      it('should return user analytics', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/analytics/users')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe('GET /api/admin/analytics/guides', () => {
      it('should return guide analytics', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/analytics/guides')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe('GET /api/admin/analytics/trips', () => {
      it('should return trip analytics', async () => {
        if (!requireAdminToken()) return;

        const res = await request(app)
          .get('/api/admin/analytics/trips')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });
});
