import request from 'supertest';
import app from '../../src/api/server';

describe('Trips API', () => {
  describe('GET /api/trips', () => {
    it('should return list of trips', async () => {
      const res = await request(app).get('/api/trips');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.meta).toBeDefined();
    });

    it('should support pagination', async () => {
      const res = await request(app).get('/api/trips?page=1&limit=5');

      expect(res.status).toBe(200);
      expect(res.body.meta.page).toBe(1);
      expect(res.body.meta.limit).toBe(5);
    });

    it('should filter by destination', async () => {
      const res = await request(app).get('/api/trips?destination=Riyadh');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      res.body.data.forEach((trip: any) => {
        expect(trip.destination.toLowerCase()).toContain('riyadh');
      });
    });

    it('should filter by price range', async () => {
      const res = await request(app).get('/api/trips?priceMin=100&priceMax=500');

      expect(res.status).toBe(200);
      res.body.data.forEach((trip: any) => {
        expect(trip.price).toBeGreaterThanOrEqual(100);
        expect(trip.price).toBeLessThanOrEqual(500);
      });
    });

    it('should support text search', async () => {
      const res = await request(app).get('/api/trips?query=historical');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/trips/featured', () => {
    it('should return featured trips', async () => {
      const res = await request(app).get('/api/trips/featured');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should limit results', async () => {
      const res = await request(app).get('/api/trips/featured?limit=3');

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeLessThanOrEqual(3);
    });
  });

  describe('GET /api/trips/destinations', () => {
    it('should return list of destinations', async () => {
      const res = await request(app).get('/api/trips/destinations');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/trips/:id', () => {
    it('should return trip details', async () => {
      // First get a trip from the list
      const listRes = await request(app).get('/api/trips?limit=1');
      const tripId = listRes.body.data[0]?.id;

      if (tripId) {
        const res = await request(app).get(`/api/trips/${tripId}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.id).toBe(tripId);
        expect(res.body.data.guide).toBeDefined();
      }
    });

    it('should return 404 for non-existent trip', async () => {
      const res = await request(app).get('/api/trips/non-existent-id');

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/trips (protected)', () => {
    let guideToken: string;

    beforeAll(async () => {
      // Login as guide
      const loginRes = await request(app)
        .post('/api/auth/guide/login')
        .send({
          email: 'ahmed.almutairi@example.com',
          password: 'Password123',
        });
      guideToken = loginRes.body.data.token;
    });

    it('should create trip for authenticated guide', async () => {
      const res = await request(app)
        .post('/api/trips')
        .set('Authorization', `Bearer ${guideToken}`)
        .send({
          title: 'Test Trip',
          description: 'A wonderful test trip',
          destination: 'Riyadh',
          durationHours: 4,
          price: 200,
          maxParticipants: 10,
          meetingPoint: {
            name: 'Test Location',
            address: '123 Test Street',
            latitude: 24.7136,
            longitude: 46.6753,
          },
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Test Trip');
    });

    it('should reject trip creation without auth', async () => {
      const res = await request(app)
        .post('/api/trips')
        .send({
          title: 'Test Trip',
          description: 'A wonderful test trip',
          destination: 'Riyadh',
          durationHours: 4,
          price: 200,
          maxParticipants: 10,
        });

      expect(res.status).toBe(401);
    });

    it('should reject trip creation for non-guide user', async () => {
      // Login as tourist
      const loginRes = await request(app)
        .post('/api/auth/tourist/login')
        .send({
          email: 'john.smith@example.com',
          password: 'Password123',
        });

      const res = await request(app)
        .post('/api/trips')
        .set('Authorization', `Bearer ${loginRes.body.data.token}`)
        .send({
          title: 'Test Trip',
          description: 'A wonderful test trip',
          destination: 'Riyadh',
          durationHours: 4,
          price: 200,
          maxParticipants: 10,
        });

      expect(res.status).toBe(403);
    });

    it('should reject trip with missing required fields', async () => {
      const res = await request(app)
        .post('/api/trips')
        .set('Authorization', `Bearer ${guideToken}`)
        .send({
          title: 'Test Trip',
        });

      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/trips/:id (protected)', () => {
    let guideToken: string;
    let tripId: string;

    beforeAll(async () => {
      // Login as guide
      const loginRes = await request(app)
        .post('/api/auth/guide/login')
        .send({
          email: 'ahmed.almutairi@example.com',
          password: 'Password123',
        });
      guideToken = loginRes.body.data.token;

      // Create a trip to update
      const createRes = await request(app)
        .post('/api/trips')
        .set('Authorization', `Bearer ${guideToken}`)
        .send({
          title: 'Trip to Update',
          description: 'A trip to be updated',
          destination: 'Riyadh',
          durationHours: 4,
          price: 200,
          maxParticipants: 10,
          meetingPoint: {
            name: 'Test Location',
            address: '123 Test Street',
            latitude: 24.7136,
            longitude: 46.6753,
          },
        });
      tripId = createRes.body.data.id;
    });

    it('should update trip for authenticated guide', async () => {
      const res = await request(app)
        .put(`/api/trips/${tripId}`)
        .set('Authorization', `Bearer ${guideToken}`)
        .send({
          title: 'Updated Trip Title',
          price: 250,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Updated Trip Title');
      expect(res.body.data.price).toBe(250);
    });

    it('should reject update without auth', async () => {
      const res = await request(app)
        .put(`/api/trips/${tripId}`)
        .send({
          title: 'Updated Trip Title',
        });

      expect(res.status).toBe(401);
    });
  });

  describe('DELETE /api/trips/:id (protected)', () => {
    let guideToken: string;
    let tripId: string;

    beforeAll(async () => {
      // Login as guide
      const loginRes = await request(app)
        .post('/api/auth/guide/login')
        .send({
          email: 'ahmed.almutairi@example.com',
          password: 'Password123',
        });
      guideToken = loginRes.body.data.token;

      // Create a trip to delete
      const createRes = await request(app)
        .post('/api/trips')
        .set('Authorization', `Bearer ${guideToken}`)
        .send({
          title: 'Trip to Delete',
          description: 'A trip to be deleted',
          destination: 'Riyadh',
          durationHours: 4,
          price: 200,
          maxParticipants: 10,
          meetingPoint: {
            name: 'Test Location',
            address: '123 Test Street',
            latitude: 24.7136,
            longitude: 46.6753,
          },
        });
      tripId = createRes.body.data.id;
    });

    it('should delete trip for authenticated guide', async () => {
      const res = await request(app)
        .delete(`/api/trips/${tripId}`)
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject delete without auth', async () => {
      const res = await request(app).delete(`/api/trips/${tripId}`);

      expect(res.status).toBe(401);
    });
  });
});
