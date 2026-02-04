import request from 'supertest';
import express from 'express';
import { createAuthRoutes } from '../../../../src/features/auth/routes/auth-routes';

describe('Auth Routes', () => {
  let app: express.Application;
  let mockAuthController: any;

  beforeEach(() => {
    mockAuthController = {
      login: jest.fn(async (req, res, _next) => {
        const { identifier, password, type } = req.body;
        if (!identifier || !password || !type) {
          res.status(400).json({ error: 'Missing required fields' });
        } else {
          res
            .status(200)
            .json({ token: 'jwt_token', user: { id: 1, name: 'John Doe', role: 'user' } });
        }
      }),
    };

    app = express();
    app.use(express.json());
    app.use('/api/auth', createAuthRoutes(mockAuthController));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully', async () => {
      const response = await request(app).post('/api/auth/login').send({
        identifier: 'john@example.com',
        password: 'password123',
        type: 'user',
      });

      expect(response.status).toBe(200);
      expect(response.body.token).toBe('jwt_token');
      expect(response.body.user.id).toBe(1);
    });

    it('should return 400 for missing fields', async () => {
      const response = await request(app).post('/api/auth/login').send({
        identifier: 'john@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(400);
    });
  });
});
