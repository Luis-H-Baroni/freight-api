import { TimeClockService } from '../../../../src/features/time-clock/services/time-clock-service';
import { AppDataSource } from '../../../../src/config/database';
import { TimeClockModel } from '../../../../src/features/time-clock/models/time-clock-model';
import { TimeClockType } from '../../../../src/types';
import { ValidationError } from '../../../../src/utils/errors';

jest.mock('../../../../src/config/database', () => ({
  AppDataSource: {
    getRepository: jest.fn(),
  },
}));

describe('TimeClockService', () => {
  let timeClockService: TimeClockService;
  let mockTimeClockRepository: any;

  beforeEach(() => {
    mockTimeClockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
    };

    (AppDataSource.getRepository as jest.Mock).mockReturnValue(mockTimeClockRepository);

    timeClockService = new TimeClockService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('clockIn', () => {
    it('should clock in successfully', async () => {
      mockTimeClockRepository.findOne.mockResolvedValue(null);
      mockTimeClockRepository.create.mockReturnValue({
        id: 1,
        employeeId: 1,
        type: TimeClockType.ENTRY,
        timestamp: new Date('2026-02-02T10:00:00Z'),
      });
      mockTimeClockRepository.save.mockResolvedValue({
        id: 1,
        employeeId: 1,
        type: TimeClockType.ENTRY,
        timestamp: new Date('2026-02-02T10:00:00Z'),
      });

      const result = await timeClockService.clockIn(1);

      expect(result.type).toBe(TimeClockType.ENTRY);
      expect(mockTimeClockRepository.create).toHaveBeenCalledWith({
        employeeId: 1,
        type: TimeClockType.ENTRY,
        timestamp: expect.any(Date),
      });
      expect(mockTimeClockRepository.save).toHaveBeenCalled();
    });

    it('should throw error if already clocked in', async () => {
      mockTimeClockRepository.findOne.mockResolvedValue({
        id: 1,
        employeeId: 1,
        type: TimeClockType.ENTRY,
        timestamp: new Date('2026-02-02T10:00:00Z'),
      });

      await expect(timeClockService.clockIn(1)).rejects.toThrow(
        new ValidationError('You are already clocked in. Please clock out first.')
      );
      expect(mockTimeClockRepository.save).not.toHaveBeenCalled();
    });

    it('should allow clock in after clock out', async () => {
      mockTimeClockRepository.findOne.mockResolvedValue({
        id: 2,
        employeeId: 1,
        type: TimeClockType.EXIT,
        timestamp: new Date('2026-02-02T18:00:00Z'),
      });
      mockTimeClockRepository.create.mockReturnValue({
        id: 3,
        employeeId: 1,
        type: TimeClockType.ENTRY,
        timestamp: new Date('2026-02-03T08:00:00Z'),
      });
      mockTimeClockRepository.save.mockResolvedValue({
        id: 3,
        employeeId: 1,
        type: TimeClockType.ENTRY,
        timestamp: new Date('2026-02-03T08:00:00Z'),
      });

      const result = await timeClockService.clockIn(1);

      expect(result.type).toBe(TimeClockType.ENTRY);
      expect(mockTimeClockRepository.save).toHaveBeenCalled();
    });
  });

  describe('clockOut', () => {
    it('should clock out successfully', async () => {
      mockTimeClockRepository.findOne.mockResolvedValue({
        id: 1,
        employeeId: 1,
        type: TimeClockType.ENTRY,
        timestamp: new Date('2026-02-02T10:00:00Z'),
      });
      mockTimeClockRepository.create.mockReturnValue({
        id: 2,
        employeeId: 1,
        type: TimeClockType.EXIT,
        timestamp: new Date('2026-02-02T18:00:00Z'),
      });
      mockTimeClockRepository.save.mockResolvedValue({
        id: 2,
        employeeId: 1,
        type: TimeClockType.EXIT,
        timestamp: new Date('2026-02-02T18:00:00Z'),
      });

      const result = await timeClockService.clockOut(1);

      expect(result.type).toBe(TimeClockType.EXIT);
      expect(mockTimeClockRepository.save).toHaveBeenCalled();
    });

    it('should throw error if not clocked in', async () => {
      mockTimeClockRepository.findOne.mockResolvedValue(null);

      await expect(timeClockService.clockOut(1)).rejects.toThrow(
        new ValidationError('You are not clocked in. Please clock in first.')
      );
      expect(mockTimeClockRepository.save).not.toHaveBeenCalled();
    });

    it('should throw error if already clocked out', async () => {
      mockTimeClockRepository.findOne.mockResolvedValue({
        id: 2,
        employeeId: 1,
        type: TimeClockType.EXIT,
        timestamp: new Date('2026-02-02T18:00:00Z'),
      });

      await expect(timeClockService.clockOut(1)).rejects.toThrow(
        new ValidationError('You are not clocked in. Please clock in first.')
      );
      expect(mockTimeClockRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('getEmployeeHistory', () => {
    it('should get employee history', async () => {
      const mockHistory = [
        {
          id: 1,
          employeeId: 1,
          type: TimeClockType.ENTRY,
          timestamp: new Date('2026-02-02T10:00:00Z'),
        },
        {
          id: 2,
          employeeId: 1,
          type: TimeClockType.EXIT,
          timestamp: new Date('2026-02-02T18:00:00Z'),
        },
      ];

      mockTimeClockRepository.find.mockResolvedValue(mockHistory);

      const result = await timeClockService.getEmployeeHistory(1);

      expect(result).toEqual(mockHistory);
      expect(mockTimeClockRepository.find).toHaveBeenCalledWith({
        where: { employeeId: 1 },
        order: { timestamp: 'DESC' as any },
      });
    });
  });
});
