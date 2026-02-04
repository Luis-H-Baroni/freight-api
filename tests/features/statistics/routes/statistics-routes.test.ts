import request from 'supertest';
import express from 'express';
import { createStatisticsRoutes } from '../../../../src/features/statistics/routes/statistics-routes';
import { authenticate } from '../../../../src/middleware/auth-middleware';
import { authorize } from '../../../../src/middleware/role-middleware';

jest.mock('../../../../src/middleware/auth-middleware');
jest.mock('../../../../src/middleware/role-middleware');

describe('Statistics Routes', () => {
  let app: express.Application;
  let mockStatisticsController: any;

  beforeEach(() => {
    mockStatisticsController = {
      getDailyOrderCount: jest.fn(async (req, res, _next) => {
        res.status(200).json({
          date: '2026-02-02T00:00.000Z',
          totalOrders: 5,
        });
      }),
    };

    (authenticate as jest.Mock).mockImplementation((req: any, res: any, next: any) => {
      if (!req.headers.authorization) {
        res.status(403).json({ error: 'Not authenticated' });
        return;
      }
      next();
    });
    (authorize as jest.Mock).mockImplementation(
      (..._roles: string[]) =>
        (req: any, res: any, next: any) => {
          const token = req.headers.authorization;
          if (token === 'Bearer manager-token') {
            next();
          } else if (token === 'Bearer fake-token') {
            next();
          } else {
            res.status(403).json({ error: 'Insufficient permissions' });
          }
        }
    );

    app = express();
    app.use(express.json());
    app.use('/api/statistics', createStatisticsRoutes(mockStatisticsController));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/statistics/manager/daily', () => {
    it("should get today's order count", async () => {
      const response = await request(app)
        .get('/api/statistics/manager/daily')
        .set('Authorization', 'Bearer manager-token');

      expect(response.status).toBe(200);
      expect(response.body.totalOrders).toBe(5);
    });

    it('should return 403 if not authenticated', async () => {
      const response = await request(app).get('/api/statistics/manager/daily');

      expect(response.status).toBe(403);
    });

    it('should return 403 if not a manager', async () => {
      (authorize as jest.Mock).mockImplementation(() => (req: any, res: any, _next: any) => {
        res.status(403).json({ error: 'Insufficient permissions' });
      });

      const response = await request(app)
        .get('/api/statistics/manager/daily')
        .set('Authorization', 'Bearer user-token');

      expect(response.status).toBe(403);
    });
  });
});
