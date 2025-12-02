import request from 'supertest';
import app from '../../src/api/server';

describe('Tourist API', () => {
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

  describe('GET /api/tourist/profile', () => {
    it('should return tourist profile', async () => {
      const res = await request(app)
        .get('/api/tourist/profile')
        .set('Authorization', `Bearer ${touristToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('john.smith@example.com');
    });

    it('should reject without auth', async () => {
      const res = await request(app).get('/api/tourist/profile');

      expect(res.status).toBe(401);
    });

    it('should reject for non-tourist user', async () => {
      // Login as guide
      const loginRes = await request(app)
        .post('/api/auth/guide/login')
        .send({
          email: 'ahmed.almutairi@example.com',
          password: 'Password123',
        });

      const res = await request(app)
        .get('/api/tourist/profile')
        .set('Authorization', `Bearer ${loginRes.body.data.token}`);

      expect(res.status).toBe(403);
    });
  });

  describe('PUT /api/tourist/profile', () => {
    it('should update tourist profile', async () => {
      const res = await request(app)
        .put('/api/tourist/profile')
        .set('Authorization', `Bearer ${touristToken}`)
        .send({
          firstName: 'John Updated',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.firstName).toBe('John Updated');
    });
  });

  describe('GET /api/tourist/bookings', () => {
    it('should return tourist bookings', async () => {
      const res = await request(app)
        .get('/api/tourist/bookings')
        .set('Authorization', `Bearer ${touristToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should support status filter', async () => {
      const res = await request(app)
        .get('/api/tourist/bookings?status=CONFIRMED')
        .set('Authorization', `Bearer ${touristToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/tourist/reviews', () => {
    it('should return tourist reviews', async () => {
      const res = await request(app)
        .get('/api/tourist/reviews')
        .set('Authorization', `Bearer ${touristToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/tourist/wishlist', () => {
    it('should return tourist wishlist', async () => {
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
      // Get a trip first
      const tripsRes = await request(app).get('/api/trips?limit=1');
      const trip = tripsRes.body.data[0];

      if (trip) {
        const res = await request(app)
          .post(`/api/tourist/wishlist/${trip.id}`)
          .set('Authorization', `Bearer ${touristToken}`);

        // May be 201 (added) or 400 (already in wishlist)
        expect([201, 400]).toContain(res.status);
        expect(res.body.success).toBeDefined();
      }
    });

    it('should reject without auth', async () => {
      const res = await request(app).post('/api/tourist/wishlist/test-trip');

      expect(res.status).toBe(401);
    });
  });

  describe('DELETE /api/tourist/wishlist/:tripId', () => {
    it('should remove trip from wishlist', async () => {
      // First add a trip to wishlist
      const tripsRes = await request(app).get('/api/trips?limit=1');
      const trip = tripsRes.body.data[0];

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

    it('should reject without auth', async () => {
      const res = await request(app).delete('/api/tourist/wishlist/test-trip');

      expect(res.status).toBe(401);
    });
  });
});
