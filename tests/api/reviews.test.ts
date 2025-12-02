import request from 'supertest';
import app from '../../src/api/server';

describe('Reviews API', () => {
  describe('GET /api/reviews/trip/:tripId', () => {
    it('should return reviews for a trip', async () => {
      // Get a trip first
      const tripsRes = await request(app).get('/api/trips?limit=1');
      const trip = tripsRes.body.data[0];

      if (trip) {
        const res = await request(app).get(`/api/reviews/trip/${trip.id}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
      }
    });

    it('should support pagination', async () => {
      const tripsRes = await request(app).get('/api/trips?limit=1');
      const trip = tripsRes.body.data[0];

      if (trip) {
        const res = await request(app).get(`/api/reviews/trip/${trip.id}?page=1&limit=5`);

        expect(res.status).toBe(200);
        expect(res.body.meta).toBeDefined();
        expect(res.body.meta.page).toBe(1);
        expect(res.body.meta.limit).toBe(5);
      }
    });
  });

  describe('GET /api/reviews/guide/:guideId', () => {
    it('should return reviews for a guide', async () => {
      // Login as guide to get guide ID
      const loginRes = await request(app)
        .post('/api/auth/guide/login')
        .send({
          email: 'ahmed.almutairi@example.com',
          password: 'Password123',
        });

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
  });

  describe('POST /api/reviews (protected)', () => {
    let touristToken: string;

    beforeAll(async () => {
      const loginRes = await request(app)
        .post('/api/auth/tourist/login')
        .send({
          email: 'john.smith@example.com',
          password: 'Password123',
        });
      touristToken = loginRes.body.data.token;
    });

    it('should reject review without auth', async () => {
      const res = await request(app)
        .post('/api/reviews')
        .send({
          tripId: 'test-trip',
          rating: 5,
          title: 'Great trip',
          comment: 'Had a wonderful time',
        });

      expect(res.status).toBe(401);
    });

    it('should reject review with missing fields', async () => {
      const res = await request(app)
        .post('/api/reviews')
        .set('Authorization', `Bearer ${touristToken}`)
        .send({
          tripId: 'test-trip',
        });

      expect(res.status).toBe(400);
    });

    it('should reject review with invalid rating', async () => {
      const res = await request(app)
        .post('/api/reviews')
        .set('Authorization', `Bearer ${touristToken}`)
        .send({
          tripId: 'test-trip',
          rating: 10, // Invalid - should be 1-5
          title: 'Great trip',
          comment: 'Had a wonderful time',
        });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/reviews/:id/report (protected)', () => {
    let touristToken: string;

    beforeAll(async () => {
      const loginRes = await request(app)
        .post('/api/auth/tourist/login')
        .send({
          email: 'john.smith@example.com',
          password: 'Password123',
        });
      touristToken = loginRes.body.data.token;
    });

    it('should reject report without auth', async () => {
      const res = await request(app)
        .post('/api/reviews/test-review/report')
        .send({
          reason: 'Inappropriate content',
        });

      expect(res.status).toBe(401);
    });

    it('should reject report without reason', async () => {
      const res = await request(app)
        .post('/api/reviews/test-review/report')
        .set('Authorization', `Bearer ${touristToken}`)
        .send({});

      expect(res.status).toBe(400);
    });
  });
});
