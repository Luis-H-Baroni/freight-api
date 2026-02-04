import request from 'supertest';
import express from 'express';
import { createTimeClockRoutes } from '../../../../src/features/time-clock/routes/time-clock-routes';
import { authenticate } from '../../../../src/middleware/auth-middleware';
import { authorize } from '../../../../src/middleware/role-middleware';

jest.mock('../../../../src/features/time-clock/controllers/time-clock-controller');
jest.mock('../../../../src/middleware/auth-middleware');
jest.mock('../../../../src/middleware/role-middleware');

describe('Time Clock Routes', () => {
  let app: express.Application;
  let mockTimeClockController: any;

  beforeEach(() => {
    mockTimeClockController = {
      clockIn: jest.fn(async (req, res, _next) => {
        res.status(200).json({
          success: true,
          timestamp: new Date('2026-02-02T10:00:00Z'),
          type: 'entry',
        });
      }),
      clockOut: jest.fn(async (req, res, _next) => {
        res.status(200).json({
          success: true,
          timestamp: new Date('2026-02-02T18:00:00Z'),
          type: 'exit',
        });
      }),
      getHistory: jest.fn(async (req, res, _next) => {
        res.status(200).json([
          {
            id: 1,
            type: 'entry',
            timestamp: new Date('2026-02-02T10:00:00Z'),
          },
          {
            id: 2,
            type: 'exit',
            timestamp: new Date('2026-02-02T18:00:00Z'),
          },
        ]);
      }),
    };

    (authenticate as jest.Mock).mockImplementation((req: any, res: any, next: any) => next());
    (authorize as jest.Mock).mockImplementation(() => (req: any, res: any, next: any) => next());

    app = express();
    app.use(express.json());
    app.use('/api/time-clock', createTimeClockRoutes(mockTimeClockController));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/time-clock/entry', () => {
    it('should clock in', async () => {
      const response = await request(app).post('/api/time-clock/entry').send({});

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.type).toBe('entry');
    });
  });

  describe('POST /api/time-clock/exit', () => {
    it('should clock out', async () => {
      const response = await request(app).post('/api/time-clock/exit').send({});

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.type).toBe('exit');
    });
  });

  describe('GET /api/time-clock/history', () => {
    it('should get history', async () => {
      const response = await request(app).get('/api/time-clock/history');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });
});
