import { Response, NextFunction } from 'express';
import { StatisticsService } from '../services/statistics-service';
import { AuthRequest } from '../../../middleware/auth-middleware';
import { sendSuccess } from '../../../utils/response-helpers';
import { UnauthorizedError } from '../../../utils/errors';

export class StatisticsController {
  private statisticsService: StatisticsService;

  constructor(statisticsService: StatisticsService = new StatisticsService()) {
    this.statisticsService = statisticsService;
  }

  async getDailyOrderCount(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('User not authenticated');
      }

      const dailyCount = await this.statisticsService.getDailyOrderCount();

      sendSuccess(
        res,
        {
          date: new Date().toISOString().split('T')[0],
          totalOrders: dailyCount,
        },
        200
      );
    } catch (error) {
      next(error);
    }
  }
}
