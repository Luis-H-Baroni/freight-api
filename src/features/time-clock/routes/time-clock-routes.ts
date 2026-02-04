import { Router } from 'express';
import { TimeClockController } from '../controllers/time-clock-controller';
import { authenticate } from '../../../middleware/auth-middleware';
import { authorize } from '../../../middleware/role-middleware';
import { UserRole } from '../../../types/enums';

export const createTimeClockRoutes = (
  timeClockController: TimeClockController = new TimeClockController()
): Router => {
  const router = Router();

  router.post(
    '/entry',
    authenticate,
    authorize(...[UserRole.MANAGER, UserRole.DELIVERY]),
    timeClockController.clockIn.bind(timeClockController)
  );
  router.post(
    '/exit',
    authenticate,
    authorize(...[UserRole.MANAGER, UserRole.DELIVERY]),
    timeClockController.clockOut.bind(timeClockController)
  );
  router.get(
    '/history',
    authenticate,
    authorize(...[UserRole.MANAGER, UserRole.DELIVERY]),
    timeClockController.getHistory.bind(timeClockController)
  );

  return router;
};
