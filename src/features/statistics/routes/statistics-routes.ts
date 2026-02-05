import { Router } from 'express';
import { StatisticsController } from '../controllers/statistics-controller';
import { authenticate } from '../../../middleware/auth-middleware';
import { authorize } from '../../../middleware/role-middleware';
import { UserRole } from '../../../types';

export const createStatisticsRoutes = (
  statisticsController: StatisticsController = new StatisticsController()
): Router => {
  const router = Router();

  /**
   * @swagger
   * /api/statistics/daily-orders:
   *   get:
   *     tags:
   *       - Statistics
   *     summary: Get daily order count
   *     description: Get total number of orders for today
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Daily order count retrieved
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 data:
   *                   type: object
   *                   properties:
   *                     date:
   *                       type: string
   *                       format: date
   *                       example: "2026-02-04"
   *                     totalOrders:
   *                       type: number
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       403:
   *         description: Forbidden - Manager role required
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.get(
    '/daily-orders',
    authenticate,
    authorize(UserRole.MANAGER),
    statisticsController.getDailyOrderCount.bind(statisticsController)
  );

  return router;
};
