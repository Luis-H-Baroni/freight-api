import request from 'supertest';
import express from 'express';
import { createUserRoutes } from '../../../../src/features/users/routes/user-routes';

jest.mock('../../../../src/middleware/auth-middleware', () => ({
  authenticate: jest.fn((req, res, next) => {
    req.userId = 1;
    next();
  }),
}));

describe('User Routes', () => {
  let app: express.Application;
  let mockUserController: any;

  beforeEach(() => {
    mockUserController = {
      register: jest.fn((req, res, _next) => {
        res.status(201).json({
          id: 1,
          name: 'John Doe',
          email: 'john@example.com',
          phone: '1234567890',
          role: 'user',
        });
      }),
      getCurrentUser: jest.fn((req, res, _next) => {
        res.status(200).json({
          id: 1,
          name: 'John Doe',
          email: 'john@example.com',
          phone: '1234567890',
          role: 'user',
        });
      }),
      updateUser: jest.fn((req, res, _next) => {
        res.status(200).json({
          id: 1,
          name: 'Jane Doe',
          email: 'john@example.com',
          phone: '9876543210',
          role: 'user',
        });
      }),
    };

    app = express();
    app.use(express.json());
    app.use('/api/users', createUserRoutes(mockUserController));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/users/register', () => {
    it('should register user', async () => {
      const response = await request(app).post('/api/users/register').send({
        name: 'John Doe',
        phone: '1234567890',
        email: 'john@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(201);
      expect(response.body.id).toBe(1);
      expect(response.body.name).toBe('John Doe');
    });
  });

  describe('GET /api/users/me', () => {
    it('should get current user', async () => {
      const response = await request(app).get('/api/users/me').set('Authorization', 'Bearer token');

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(1);
      expect(response.body.name).toBe('John Doe');
    });
  });

  describe('PUT /api/users/me', () => {
    it('should update user', async () => {
      const response = await request(app)
        .put('/api/users/me')
        .set('Authorization', 'Bearer token')
        .send({
          name: 'Jane Doe',
          phone: '9876543210',
        });

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Jane Doe');
      expect(response.body.phone).toBe('9876543210');
    });
  });
});
