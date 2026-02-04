import { Router } from 'express';
import { StatisticsController } from '../controllers/statistics-controller';
import { authenticate } from '../../../middleware/auth-middleware';
import { authorize } from '../../../middleware/role-middleware';
import { UserRole } from '../../../types';

export const createStatisticsRoutes = (
  statisticsController: StatisticsController = new StatisticsController()
): Router => {
  const router = Router();

  router.get(
    '/daily-orders',
    authenticate,
    authorize(UserRole.MANAGER),
    statisticsController.getDailyOrderCount.bind(statisticsController)
  );

  return router;
};
