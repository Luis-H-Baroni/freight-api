import { Request, Response, NextFunction } from 'express';
import { TimeClockController } from '../../../../src/features/time-clock/controllers/time-clock-controller';
import { TimeClockType } from '../../../../src/types/enums';

jest.mock('../../../../src/features/time-clock/services/time-clock-service');

describe('TimeClockController', () => {
  let timeClockController: TimeClockController;
  let mockTimeClockService: any;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockTimeClockService = {
      clockIn: jest.fn(),
      clockOut: jest.fn(),
      getEmployeeHistory: jest.fn(),
    };

    timeClockController = new TimeClockController(mockTimeClockService);

    mockReq = {
      userId: 1,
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

  describe('clockIn', () => {
    it('should clock in successfully', async () => {
      const mockTimeClock = {
        id: 1,
        type: TimeClockType.ENTRY,
        timestamp: new Date('2026-02-02T10:00:00Z'),
      };

      mockTimeClockService.clockIn.mockResolvedValue(mockTimeClock);

      await timeClockController.clockIn(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        timestamp: mockTimeClock.timestamp,
        type: mockTimeClock.type,
      });
      expect(mockTimeClockService.clockIn).toHaveBeenCalledWith(1);
    });

    it('should return 401 if user not authenticated', async () => {
      (mockReq as any).userId = undefined;

      await timeClockController.clockIn(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'User not authenticated' });
    });

    it('should pass errors to error handler', async () => {
      const error = new Error('Already clocked in');
      mockTimeClockService.clockIn.mockRejectedValue(error);

      await timeClockController.clockIn(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('clockOut', () => {
    it('should clock out successfully', async () => {
      const mockTimeClock = {
        id: 2,
        type: TimeClockType.EXIT,
        timestamp: new Date('2026-02-02T18:00:00Z'),
      };

      mockTimeClockService.clockOut.mockResolvedValue(mockTimeClock);

      await timeClockController.clockOut(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        timestamp: mockTimeClock.timestamp,
        type: mockTimeClock.type,
      });
      expect(mockTimeClockService.clockOut).toHaveBeenCalledWith(1);
    });

    it('should pass errors to error handler', async () => {
      const error = new Error('Not clocked in');
      mockTimeClockService.clockOut.mockRejectedValue(error);

      await timeClockController.clockOut(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('getHistory', () => {
    it('should get employee history', async () => {
      const mockHistory = [
        {
          id: 1,
          type: TimeClockType.ENTRY,
          timestamp: new Date('2026-02-02T10:00:00Z'),
        },
        {
          id: 2,
          type: TimeClockType.EXIT,
          timestamp: new Date('2026-02-02T18:00:00Z'),
        },
      ];

      mockTimeClockService.getEmployeeHistory.mockResolvedValue(mockHistory);
      (mockReq as any).userId = 1;

      await timeClockController.getHistory(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockHistory);
    });

    it('should return 401 if user not authenticated', async () => {
      (mockReq as any).userId = undefined;

      await timeClockController.getHistory(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'User not authenticated' });
    });
  });
});
