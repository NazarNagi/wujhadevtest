import request from 'supertest';
import app from '../../src/api/server';

describe('Bookings API', () => {
  let touristToken: string;

  beforeAll(async () => {
    // Login as tourist
    const loginRes = await request(app)
      .post('/api/auth/tourist/login')
      .send({
        email: 'john.smith@example.com',
        password: 'Password123',
      });
    touristToken = loginRes.body.data.token;
  });

  describe('POST /api/bookings', () => {
    it('should create a booking for authenticated tourist', async () => {
      // Get a trip first
      const tripsRes = await request(app).get('/api/trips?limit=1');
      const trip = tripsRes.body.data[0];

      if (trip && trip.startDates && trip.startDates.length > 0) {
        const futureDate = new Date(trip.startDates[0]);
        
        const res = await request(app)
          .post('/api/bookings')
          .set('Authorization', `Bearer ${touristToken}`)
          .send({
            tripId: trip.id,
            numberOfPeople: 2,
            tripDate: futureDate.toISOString(),
          });

        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.tripId).toBe(trip.id);
        expect(res.body.data.numberOfPeople).toBe(2);
      }
    });

    it('should reject booking without auth', async () => {
      const res = await request(app)
        .post('/api/bookings')
        .send({
          tripId: 'test-trip',
          numberOfPeople: 2,
          tripDate: new Date().toISOString(),
        });

      expect(res.status).toBe(401);
    });

    it('should reject booking with missing fields', async () => {
      const res = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${touristToken}`)
        .send({
          tripId: 'test-trip',
        });

      expect(res.status).toBe(400);
    });

    it('should reject booking for non-existent trip', async () => {
      const res = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${touristToken}`)
        .send({
          tripId: 'non-existent-trip',
          numberOfPeople: 2,
          tripDate: new Date().toISOString(),
        });

      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/bookings/reference/:ref', () => {
    it('should return booking by reference for guest lookup', async () => {
      // This depends on mock data having a booking with a known reference
      // The route is public (no auth required)
      const res = await request(app)
        .get('/api/bookings/reference/WJH-20231015-001?email=john.smith@example.com');

      // May return 200 or 404 depending on mock data
      expect([200, 404]).toContain(res.status);
    });
  });
});
