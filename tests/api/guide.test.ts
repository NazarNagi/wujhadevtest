import request from 'supertest';
import app from '../../src/api/server';

describe('Guide API', () => {
  let guideToken: string;

  beforeAll(async () => {
    const loginRes = await request(app)
      .post('/api/auth/guide/login')
      .send({
        email: 'ahmed.almutairi@example.com',
        password: 'Password123',
      });
    guideToken = loginRes.body.data.token;
  });

  describe('GET /api/guide/profile', () => {
    it('should return guide profile', async () => {
      const res = await request(app)
        .get('/api/guide/profile')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('ahmed.almutairi@example.com');
    });

    it('should reject without auth', async () => {
      const res = await request(app).get('/api/guide/profile');

      expect(res.status).toBe(401);
    });

    it('should reject for non-guide user', async () => {
      // Login as tourist
      const loginRes = await request(app)
        .post('/api/auth/tourist/login')
        .send({
          email: 'john.smith@example.com',
          password: 'Password123',
        });

      const res = await request(app)
        .get('/api/guide/profile')
        .set('Authorization', `Bearer ${loginRes.body.data.token}`);

      expect(res.status).toBe(403);
    });
  });

  describe('PUT /api/guide/profile', () => {
    it('should update guide profile', async () => {
      const res = await request(app)
        .put('/api/guide/profile')
        .set('Authorization', `Bearer ${guideToken}`)
        .send({
          bio: 'Updated bio for testing',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.bio).toBe('Updated bio for testing');
    });
  });

  describe('GET /api/guide/trips', () => {
    it('should return guide trips', async () => {
      const res = await request(app)
        .get('/api/guide/trips')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/guide/bookings', () => {
    it('should return guide bookings', async () => {
      const res = await request(app)
        .get('/api/guide/bookings')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should support status filter', async () => {
      const res = await request(app)
        .get('/api/guide/bookings?status=CONFIRMED')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/guide/earnings', () => {
    it('should return guide earnings', async () => {
      const res = await request(app)
        .get('/api/guide/earnings')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/guide/earnings/summary', () => {
    it('should return earnings summary', async () => {
      const res = await request(app)
        .get('/api/guide/earnings/summary')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/guide/availability', () => {
    it('should return guide availability', async () => {
      const res = await request(app)
        .get('/api/guide/availability')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/guide/reviews', () => {
    it('should return guide reviews', async () => {
      const res = await request(app)
        .get('/api/guide/reviews')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/guide/dashboard', () => {
    it('should return guide dashboard', async () => {
      const res = await request(app)
        .get('/api/guide/dashboard')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/guide/notifications', () => {
    it('should return guide notifications', async () => {
      const res = await request(app)
        .get('/api/guide/notifications')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/guide/withdrawals', () => {
    it('should return guide withdrawals', async () => {
      const res = await request(app)
        .get('/api/guide/withdrawals')
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
