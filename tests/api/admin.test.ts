import request from 'supertest';
import app from '../../src/api/server';

describe('Admin API', () => {
  let adminToken: string;

  beforeAll(async () => {
    const loginRes = await request(app)
      .post('/api/auth/admin/login')
      .send({
        email: 'nazarzomrawi@outlook.com',
        password: 'AlbahaDownTown0556242696*',
      });
    adminToken = loginRes.body.data.token;
  });

  describe('Authentication', () => {
    it('should reject all admin routes without auth', async () => {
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
      }
    });

    it('should reject admin routes for non-admin users', async () => {
      // Login as tourist
      const loginRes = await request(app)
        .post('/api/auth/tourist/login')
        .send({
          email: 'john.smith@example.com',
          password: 'password123',
        });

      const res = await request(app)
        .get('/api/admin/guides')
        .set('Authorization', `Bearer ${loginRes.body.data.token}`);

      expect(res.status).toBe(403);
    });
  });

  describe('Guide Approval', () => {
    describe('GET /api/admin/guides/pending', () => {
      it('should return pending guide applications', async () => {
        const res = await request(app)
          .get('/api/admin/guides/pending')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });

  describe('Guide Management', () => {
    describe('GET /api/admin/guides', () => {
      it('should return all guides', async () => {
        const res = await request(app)
          .get('/api/admin/guides')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });

      it('should support pagination', async () => {
        const res = await request(app)
          .get('/api/admin/guides?page=1&limit=5')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
      });
    });
  });

  describe('Tourist Management', () => {
    describe('GET /api/admin/tourists', () => {
      it('should return all tourists', async () => {
        const res = await request(app)
          .get('/api/admin/tourists')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });

  describe('Trip Management', () => {
    describe('GET /api/admin/trips', () => {
      it('should return all trips', async () => {
        const res = await request(app)
          .get('/api/admin/trips')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });

  describe('Booking Management', () => {
    describe('GET /api/admin/bookings', () => {
      it('should return all bookings', async () => {
        const res = await request(app)
          .get('/api/admin/bookings')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });

      it('should support status filter', async () => {
        const res = await request(app)
          .get('/api/admin/bookings?status=CONFIRMED')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
      });
    });
  });

  describe('Withdrawal Management', () => {
    describe('GET /api/admin/withdrawals/pending', () => {
      it('should return pending withdrawals', async () => {
        const res = await request(app)
          .get('/api/admin/withdrawals/pending')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });

  describe('Review Moderation', () => {
    describe('GET /api/admin/reviews', () => {
      it('should return all reviews', async () => {
        const res = await request(app)
          .get('/api/admin/reviews')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe('GET /api/admin/reviews/reported', () => {
      it('should return reported reviews', async () => {
        const res = await request(app)
          .get('/api/admin/reviews/reported')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });

  describe('Dashboard & Analytics', () => {
    describe('GET /api/admin/dashboard', () => {
      it('should return dashboard data', async () => {
        const res = await request(app)
          .get('/api/admin/dashboard')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe('GET /api/admin/dashboard/summary', () => {
      it('should return dashboard summary', async () => {
        const res = await request(app)
          .get('/api/admin/dashboard/summary')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe('GET /api/admin/analytics/revenue', () => {
      it('should return revenue analytics', async () => {
        const res = await request(app)
          .get('/api/admin/analytics/revenue')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });

      it('should support period parameter', async () => {
        const res = await request(app)
          .get('/api/admin/analytics/revenue?period=week')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
      });
    });

    describe('GET /api/admin/analytics/bookings', () => {
      it('should return booking analytics', async () => {
        const res = await request(app)
          .get('/api/admin/analytics/bookings')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe('GET /api/admin/analytics/users', () => {
      it('should return user analytics', async () => {
        const res = await request(app)
          .get('/api/admin/analytics/users')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe('GET /api/admin/analytics/guides', () => {
      it('should return guide analytics', async () => {
        const res = await request(app)
          .get('/api/admin/analytics/guides')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });

    describe('GET /api/admin/analytics/trips', () => {
      it('should return trip analytics', async () => {
        const res = await request(app)
          .get('/api/admin/analytics/trips')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      });
    });
  });
});
