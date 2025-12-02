import request from 'supertest';
import app from '../../src/api/server';

describe('Auth API', () => {

  describe('POST /api/auth/tourist/register', () => {
    it('should register a new tourist', async () => {
      const res = await request(app)
        .post('/api/auth/tourist/register')
        .send({
          email: 'newtourist@example.com',
          password: 'Password123!',
          firstName: 'Test',
          lastName: 'User',
          phone: '+966501234567',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe('newtourist@example.com');
      expect(res.body.data.user.role).toBe('tourist');
    });

    it('should reject registration with invalid email', async () => {
      const res = await request(app)
        .post('/api/auth/tourist/register')
        .send({
          email: 'invalid-email',
          password: 'Password123!',
          firstName: 'Test',
          lastName: 'User',
          phone: '+966501234567',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject registration with short password', async () => {
      const res = await request(app)
        .post('/api/auth/tourist/register')
        .send({
          email: 'test@example.com',
          password: 'short',
          firstName: 'Test',
          lastName: 'User',
          phone: '+966501234567',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject registration with missing fields', async () => {
      const res = await request(app)
        .post('/api/auth/tourist/register')
        .send({
          email: 'test@example.com',
          password: 'Password123!',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject duplicate email registration', async () => {
      // First registration
      await request(app)
        .post('/api/auth/tourist/register')
        .send({
          email: 'duplicate@example.com',
          password: 'Password123!',
          firstName: 'Test',
          lastName: 'User',
          phone: '+966501234567',
        });

      // Second registration with same email
      const res = await request(app)
        .post('/api/auth/tourist/register')
        .send({
          email: 'duplicate@example.com',
          password: 'Password123!',
          firstName: 'Another',
          lastName: 'User',
          phone: '+966501234568',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('EMAIL_EXISTS');
    });
  });

  describe('POST /api/auth/tourist/login', () => {
    it('should login with valid credentials', async () => {
      // Use existing verified tourist from mock data
      const res = await request(app)
        .post('/api/auth/tourist/login')
        .send({
          email: 'john.smith@example.com',
          password: 'Password123',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.role).toBe('tourist');
    });

    it('should reject login with invalid password', async () => {
      const res = await request(app)
        .post('/api/auth/tourist/login')
        .send({
          email: 'john.smith@example.com',
          password: 'wrongpassword',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject login with non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/tourist/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'Password123',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/guide/register', () => {
    it('should register a new guide', async () => {
      const res = await request(app)
        .post('/api/auth/guide/register')
        .send({
          email: 'newguide@example.com',
          password: 'Password123!',
          firstName: 'Guide',
          lastName: 'User',
          phone: '+966501234567',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe('newguide@example.com');
      expect(res.body.data.user.role).toBe('guide');
    });
  });

  describe('POST /api/auth/guide/login', () => {
    it('should login guide with valid credentials', async () => {
      // Use existing verified guide from mock data
      const res = await request(app)
        .post('/api/auth/guide/login')
        .send({
          email: 'ahmed.almutairi@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.role).toBe('guide');
    });
  });

  describe('POST /api/auth/admin/login', () => {
    it('should login admin with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/admin/login')
        .send({
          email: 'nazarzomrawi@outlook.com',
          password: 'AlbahaDownTown0556242696*',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.role).toBe('admin');
    });

    it('should reject admin login with invalid password', async () => {
      const res = await request(app)
        .post('/api/auth/admin/login')
        .send({
          email: 'nazarzomrawi@outlook.com',
          password: 'wrongpassword',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should logout authenticated user', async () => {
      // Login first
      const loginRes = await request(app)
        .post('/api/auth/tourist/login')
        .send({
          email: 'john.smith@example.com',
          password: 'password123',
        });

      const token = loginRes.body.data.token;

      // Logout
      const res = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject logout without token', async () => {
      const res = await request(app).post('/api/auth/logout');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return current user info', async () => {
      // Login first
      const loginRes = await request(app)
        .post('/api/auth/tourist/login')
        .send({
          email: 'john.smith@example.com',
          password: 'password123',
        });

      const token = loginRes.body.data.token;

      // Get current user
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('john.smith@example.com');
    });

    it('should reject request without token', async () => {
      const res = await request(app).get('/api/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});

describe('Health Check', () => {
  it('GET /api/health should return status ok', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });
});
