import { Response, NextFunction } from 'express';
import { TimeClockService } from '../services/time-clock-service';
import { AuthRequest } from '../../../middleware/auth-middleware';

export class TimeClockController {
  private timeClockService: TimeClockService;

  constructor(timeClockService: TimeClockService = new TimeClockService()) {
    this.timeClockService = timeClockService;
  }

  async clockIn(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const timeClock = await this.timeClockService.clockIn(req.userId);

      res.status(200).json({
        success: true,
        timestamp: timeClock.timestamp,
        type: timeClock.type,
      });
    } catch (error) {
      next(error);
    }
  }

  async clockOut(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const timeClock = await this.timeClockService.clockOut(req.userId);

      res.status(200).json({
        success: true,
        timestamp: timeClock.timestamp,
        type: timeClock.type,
      });
    } catch (error) {
      next(error);
    }
  }

  async getHistory(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const history = await this.timeClockService.getEmployeeHistory(req.userId);

      res.status(200).json(history);
    } catch (error) {
      next(error);
    }
  }
}
