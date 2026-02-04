import { Request, Response, NextFunction } from 'express';
import { StatisticsController } from '../../../../src/features/statistics/controllers/statistics-controller';

jest.mock('../../../../src/features/statistics/services/statistics-service');

describe('StatisticsController', () => {
  let statisticsController: StatisticsController;
  let mockStatisticsService: any;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockStatisticsService = {
      getDailyOrderCount: jest.fn(),
    };

    statisticsController = new StatisticsController(mockStatisticsService);

    mockReq = {
      userId: 1,
      userRole: 'manager',
      params: {},
      body: {},
    } as any;
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getDailyOrderCount', () => {
    it("should get today's order count", async () => {
      const dailyCount = 5;

      mockStatisticsService.getDailyOrderCount.mockResolvedValue(dailyCount);

      await statisticsController.getDailyOrderCount(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        date: expect.any(String),
        totalOrders: 5,
      });
    });

    it('should return 401 if user not authenticated', async () => {
      (mockReq as any).userId = undefined;

      await statisticsController.getDailyOrderCount(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'User not authenticated' });
    });

    it('should pass error to next for insufficient permissions', async () => {
      (mockReq as any).userRole = 'user';

      const { AppError } = require('../../../../src/middleware/error-middleware');
      mockStatisticsService.getDailyOrderCount.mockRejectedValue(
        new AppError(403, 'Insufficient permissions')
      );

      await statisticsController.getDailyOrderCount(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as any).mock.calls[0][0].message).toBe('Insufficient permissions');
      expect((mockNext as any).mock.calls[0][0].statusCode).toBe(403);
    });
  });
});
