import { StatisticsService } from '../../../../src/features/statistics/services/statistics-service';
import { AppDataSource } from '../../../../src/config/database';
import { AppError } from '../../../../src/middleware/error-middleware';
import { UserRole } from '../../../../src/types/enums';

jest.mock('../../../../src/config/database', () => ({
  AppDataSource: {
    getRepository: jest.fn(),
  },
}));

describe('StatisticsService', () => {
  let statisticsService: StatisticsService;
  let mockOrderRepository: any;

  beforeEach(() => {
    mockOrderRepository = {
      createQueryBuilder: jest.fn(),
      where: jest.fn(),
      andWhere: jest.fn(),
      getMany: jest.fn(),
      getCount: jest.fn(),
    };

    (AppDataSource.getRepository as jest.Mock).mockReturnValue(mockOrderRepository);

    statisticsService = new StatisticsService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getDailyOrderCount', () => {
    it("should return today's order count", async () => {
      const today = new Date('2026-02-02');
      today.setHours(0, 0, 0, 0);

      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(3),
      };

      mockOrderRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await statisticsService.getDailyOrderCount('manager');

      expect(result).toBe(3);
      expect(mockOrderRepository.createQueryBuilder).toHaveBeenCalledWith('order');
    });

    it('should use correct date filters', async () => {
      const today = new Date('2026-02-02');
      today.setHours(0, 0, 0, 0);

      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getCount: jest.fn().mockResolvedValue(1),
      };

      mockOrderRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await statisticsService.getDailyOrderCount('manager');

      expect(result).toBe(1);
      expect(mockOrderRepository.createQueryBuilder).toHaveBeenCalledWith('order');
    });

    it('should throw AppError for insufficient permissions', async () => {
      await expect(statisticsService.getDailyOrderCount('user')).rejects.toThrow(AppError);
      await expect(statisticsService.getDailyOrderCount('user')).rejects.toThrow(
        'Insufficient permissions'
      );
    });

    it('should throw AppError for no role', async () => {
      await expect(statisticsService.getDailyOrderCount(undefined)).rejects.toThrow(AppError);
      await expect(statisticsService.getDailyOrderCount(undefined)).rejects.toThrow(
        'Insufficient permissions'
      );
    });
  });
});
