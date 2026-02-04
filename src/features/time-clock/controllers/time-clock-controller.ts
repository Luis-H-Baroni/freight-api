import { Response, NextFunction } from 'express';
import { TimeClockService } from '../services/time-clock-service';
import { AuthRequest } from '../../../middleware/auth-middleware';
import { sendSuccess } from '../../../utils/response-helpers';
import { UnauthorizedError } from '../../../utils/errors';

export class TimeClockController {
  private timeClockService: TimeClockService;

  constructor(timeClockService: TimeClockService = new TimeClockService()) {
    this.timeClockService = timeClockService;
  }

  async clockIn(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('User not authenticated');
      }

      const timeClock = await this.timeClockService.clockIn(req.userId);

      sendSuccess(
        res,
        {
          timestamp: timeClock.timestamp,
          type: timeClock.type,
        },
        200,
        'Clocked in successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  async clockOut(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('User not authenticated');
      }

      const timeClock = await this.timeClockService.clockOut(req.userId);

      sendSuccess(
        res,
        {
          timestamp: timeClock.timestamp,
          type: timeClock.type,
        },
        200,
        'Clocked out successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  async getHistory(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('User not authenticated');
      }

      const history = await this.timeClockService.getEmployeeHistory(req.userId);

      sendSuccess(res, history, 200);
    } catch (error) {
      next(error);
    }
  }
}
