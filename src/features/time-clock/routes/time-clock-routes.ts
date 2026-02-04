import { Router } from 'express';
import { TimeClockController } from '../controllers/time-clock-controller';
import { authenticate } from '../../../middleware/auth-middleware';
import { authorize } from '../../../middleware/role-middleware';
import { UserRole } from '../../../types';

export const createTimeClockRoutes = (
  timeClockController: TimeClockController = new TimeClockController()
): Router => {
  const router = Router();

  router.post(
    '/clock-in',
    authenticate,
    authorize(UserRole.DELIVERY, UserRole.MANAGER),
    timeClockController.clockIn.bind(timeClockController)
  );
  router.post(
    '/clock-out',
    authenticate,
    authorize(UserRole.DELIVERY, UserRole.MANAGER),
    timeClockController.clockOut.bind(timeClockController)
  );
  router.get(
    '/history',
    authenticate,
    authorize(UserRole.DELIVERY, UserRole.MANAGER),
    timeClockController.getHistory.bind(timeClockController)
  );

  return router;
};
