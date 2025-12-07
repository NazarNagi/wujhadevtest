/**
 * ============================================================================
 * TRIPS API TEST SUITE
 * ============================================================================
 * 
 * This test suite covers the Trips API endpoints for the WujhaTrip platform.
 * 
 * TEST CREDENTIALS (from mock data):
 * - Tourist: tourist@test.com / Test1234!
 * - Guide (verified): guide@test.com / Test1234!
 * - Guide (pending): pending.guide@test.com / Test1234!
 * 
 * ENDPOINTS TESTED:
 * - GET    /api/trips           - List/search trips (public)
 * - GET    /api/trips/featured  - Get featured trips (public)
 * - GET    /api/trips/destinations - Get available destinations (public)
 * - GET    /api/trips/:id       - Get trip details (public)
 * - POST   /api/trips           - Create trip (guide only)
 * - PUT    /api/trips/:id       - Update trip (guide only)
 * - DELETE /api/trips/:id       - Delete trip (guide only)
 * 
 * API RESPONSE FORMAT:
 * {
 *   success: boolean,
 *   data: {
 *     data: Trip[],      // For list endpoints
 *     total: number,
 *     page: number, 
 *     limit: number,
 *     totalPages: number
 *   } | Trip | object    // For single item endpoints
 * }
 * ============================================================================
 */

import request from 'supertest';
import app from '../../src/api/server';

// Test credentials from mock data (bcrypt hashed with Test1234!)
const TEST_TOURIST = {
  email: 'tourist@test.com',
  password: 'Test1234!',
};

const TEST_GUIDE = {
  email: 'guide@test.com',
  password: 'Test1234!',
};

describe('Trips API', () => {
  /**
   * ========================================================================
   * PUBLIC ENDPOINT TESTS
   * ========================================================================
   * These tests verify endpoints that don't require authentication.
   */
  describe('GET /api/trips', () => {
    it('should return list of trips with pagination metadata', async () => {
      const res = await request(app).get('/api/trips');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeDefined();
      // API returns nested data structure: { data: { data: [...], total, page, limit, totalPages }}
      expect(res.body.data.data).toBeDefined();
      expect(Array.isArray(res.body.data.data)).toBe(true);
    });

    it('should support pagination with page and limit parameters', async () => {
      const res = await request(app).get('/api/trips?page=1&limit=5');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.page).toBe(1);
      expect(res.body.data.limit).toBe(5);
      expect(res.body.data.totalPages).toBeGreaterThanOrEqual(1);
    });

    it('should filter trips by destination', async () => {
      const res = await request(app).get('/api/trips?destination=Riyadh');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // All returned trips should match the destination filter
      if (res.body.data.data.length > 0) {
        res.body.data.data.forEach((trip: any) => {
          expect(trip.destination.toLowerCase()).toContain('riyadh');
        });
      }
    });

    it('should filter trips by price range', async () => {
      const res = await request(app).get('/api/trips?priceMin=100&priceMax=500');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // All returned trips should be within price range
      if (res.body.data.data.length > 0) {
        res.body.data.data.forEach((trip: any) => {
          expect(trip.price).toBeGreaterThanOrEqual(100);
          expect(trip.price).toBeLessThanOrEqual(500);
        });
      }
    });

    it('should support text search query', async () => {
      const res = await request(app).get('/api/trips?query=historical');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/trips/featured', () => {
    it('should return featured trips as an array', async () => {
      const res = await request(app).get('/api/trips/featured');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should limit results when limit parameter is provided', async () => {
      const res = await request(app).get('/api/trips/featured?limit=3');

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeLessThanOrEqual(3);
    });
  });

  describe('GET /api/trips/destinations', () => {
    it('should return list of available destinations', async () => {
      const res = await request(app).get('/api/trips/destinations');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/trips/:id', () => {
    it('should return trip details with guide information', async () => {
      // First get a trip from the list
      const listRes = await request(app).get('/api/trips?limit=1');

      if (listRes.body.data.data && listRes.body.data.data.length > 0) {
        const tripId = listRes.body.data.data[0].id;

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

  /**
   * ========================================================================
   * PROTECTED ENDPOINT TESTS - TRIP CREATION
   * ========================================================================
   * Only verified guides can create trips.
   */
  describe('POST /api/trips (protected)', () => {
    let guideToken: string;

    beforeAll(async () => {
      // Login as verified guide (guide@test.com has verified status)
      const loginRes = await request(app)
        .post('/api/auth/guide/login')
        .send(TEST_GUIDE);

      if (loginRes.body.success) {
        guideToken = loginRes.body.data.token;
      }
    });

    it('should create trip for authenticated verified guide', async () => {
      if (!guideToken) {
        console.log('Skipping: Guide login failed');
        return;
      }

      const tripData = {
        title: 'Test Trip - API Test',
        description: 'A wonderful test trip created via API testing. This trip showcases the best of Saudi Arabia.',
        destination: 'Riyadh',
        durationHours: 4,
        price: 200,
        maxParticipants: 10,
        includedServices: ['Transportation', 'Lunch'],
        excludedServices: ['Hotel'],
        meetingPoint: {
          name: 'Test Location',
          address: '123 Test Street, Riyadh',
          latitude: 24.7136,
          longitude: 46.6753,
        },
        categories: ['Historical Tours', 'Cultural Experiences'],
      };

      const res = await request(app)
        .post('/api/trips')
        .set('Authorization', `Bearer ${guideToken}`)
        .send(tripData);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Test Trip - API Test');
      expect(res.body.data.destination).toBe('Riyadh');
    });

    it('should reject trip creation without authentication', async () => {
      const res = await request(app)
        .post('/api/trips')
        .send({
          title: 'Unauthorized Trip',
          description: 'This should fail',
          destination: 'Riyadh',
          durationHours: 4,
          price: 200,
          maxParticipants: 10,
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should reject trip creation for non-guide user (tourist)', async () => {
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
        .post('/api/trips')
        .set('Authorization', `Bearer ${touristToken}`)
        .send({
          title: 'Tourist Trip',
          description: 'Tourists should not be able to create trips',
          destination: 'Riyadh',
          durationHours: 4,
          price: 200,
          maxParticipants: 10,
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should reject trip with missing required fields', async () => {
      if (!guideToken) {
        console.log('Skipping: Guide login failed');
        return;
      }

      const res = await request(app)
        .post('/api/trips')
        .set('Authorization', `Bearer ${guideToken}`)
        .send({
          title: 'Incomplete Trip',
          // Missing: description, destination, price, etc.
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  /**
   * ========================================================================
   * PROTECTED ENDPOINT TESTS - TRIP UPDATE
   * ========================================================================
   */
  describe('PUT /api/trips/:id (protected)', () => {
    let guideToken: string;
    let tripId: string;

    beforeAll(async () => {
      // Login as guide
      const loginRes = await request(app)
        .post('/api/auth/guide/login')
        .send(TEST_GUIDE);

      if (!loginRes.body.success) {
        console.log('Guide login failed, skipping update tests');
        return;
      }

      guideToken = loginRes.body.data.token;

      // Create a trip to update
      const createRes = await request(app)
        .post('/api/trips')
        .set('Authorization', `Bearer ${guideToken}`)
        .send({
          title: 'Trip to Update',
          description: 'A trip that will be updated in tests. This is a comprehensive description.',
          destination: 'Jeddah',
          durationHours: 4,
          price: 200,
          maxParticipants: 10,
          includedServices: ['Guide'],
          excludedServices: [],
          meetingPoint: {
            name: 'Test Location',
            address: '123 Test Street',
            latitude: 24.7136,
            longitude: 46.6753,
          },
        });

      if (createRes.body.success) {
        tripId = createRes.body.data.id;
      }
    });

    it('should update trip for authenticated guide', async () => {
      if (!guideToken || !tripId) {
        console.log('Skipping: Setup failed');
        return;
      }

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

    it('should reject update without authentication', async () => {
      if (!tripId) {
        console.log('Skipping: No trip ID');
        return;
      }

      const res = await request(app)
        .put(`/api/trips/${tripId}`)
        .send({
          title: 'Unauthorized Update',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  /**
   * ========================================================================
   * PROTECTED ENDPOINT TESTS - TRIP DELETION
   * ========================================================================
   */
  describe('DELETE /api/trips/:id (protected)', () => {
    let guideToken: string;
    let tripId: string;

    beforeAll(async () => {
      // Login as guide
      const loginRes = await request(app)
        .post('/api/auth/guide/login')
        .send(TEST_GUIDE);

      if (!loginRes.body.success) {
        console.log('Guide login failed, skipping delete tests');
        return;
      }

      guideToken = loginRes.body.data.token;

      // Create a trip to delete
      const createRes = await request(app)
        .post('/api/trips')
        .set('Authorization', `Bearer ${guideToken}`)
        .send({
          title: 'Trip to Delete',
          description: 'A trip that will be deleted in tests. This is for testing purposes only.',
          destination: 'AlUla',
          durationHours: 4,
          price: 200,
          maxParticipants: 10,
          includedServices: [],
          excludedServices: [],
          meetingPoint: {
            name: 'Test Location',
            address: '123 Test Street',
            latitude: 24.7136,
            longitude: 46.6753,
          },
        });

      if (createRes.body.success) {
        tripId = createRes.body.data.id;
      }
    });

    it('should delete trip for authenticated guide', async () => {
      if (!guideToken || !tripId) {
        console.log('Skipping: Setup failed');
        return;
      }

      const res = await request(app)
        .delete(`/api/trips/${tripId}`)
        .set('Authorization', `Bearer ${guideToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject delete without authentication', async () => {
      // Try to delete any trip without auth
      const res = await request(app).delete('/api/trips/some-trip-id');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
