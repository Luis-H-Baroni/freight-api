import { Response, NextFunction } from 'express';
import { StatisticsService } from '../services/statistics-service';
import { AuthRequest } from '../../../middleware/auth-middleware';

export class StatisticsController {
  private statisticsService: StatisticsService;

  constructor(statisticsService: StatisticsService = new StatisticsService()) {
    this.statisticsService = statisticsService;
  }

  async getDailyOrderCount(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const dailyCount = await this.statisticsService.getDailyOrderCount(req.userRole);

      res.status(200).json({
        date: new Date().toISOString().split('T')[0],
        totalOrders: dailyCount,
      });
    } catch (error) {
      next(error);
    }
  }
}
