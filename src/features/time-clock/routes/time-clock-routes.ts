import { Router } from 'express';
import { TimeClockController } from '../controllers/time-clock-controller';
import { authenticate } from '../../../middleware/auth-middleware';
import { authorize } from '../../../middleware/role-middleware';
import { UserRole } from '../../../types';

export const createTimeClockRoutes = (
  timeClockController: TimeClockController = new TimeClockController()
): Router => {
  const router = Router();

  /**
   * @swagger
   * /api/time-clock/clock-in:
   *   post:
   *     tags:
   *       - Time Clock
   *     summary: Clock in
   *     description: Record clock-in time for employee
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Clocked in successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   properties:
   *                     timestamp:
   *                       type: string
   *                       format: date-time
   *                     type:
   *                       type: string
   *                       enum: [entry]
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       403:
   *         description: Forbidden - Delivery or Manager role required
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.post(
    '/clock-in',
    authenticate,
    authorize(UserRole.DELIVERY, UserRole.MANAGER),
    timeClockController.clockIn.bind(timeClockController)
  );

  /**
   * @swagger
   * /api/time-clock/clock-out:
   *   post:
   *     tags:
   *       - Time Clock
   *     summary: Clock out
   *     description: Record clock-out time for employee
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Clocked out successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   properties:
   *                     timestamp:
   *                       type: string
   *                       format: date-time
   *                     type:
   *                       type: string
   *                       enum: [exit]
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       403:
   *         description: Forbidden - Delivery or Manager role required
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.post(
    '/clock-out',
    authenticate,
    authorize(UserRole.DELIVERY, UserRole.MANAGER),
    timeClockController.clockOut.bind(timeClockController)
  );

  /**
   * @swagger
   * /api/time-clock/history:
   *   get:
   *     tags:
   *       - Time Clock
   *     summary: Get time clock history
   *     description: Get clock-in/out history for current employee
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Time clock history retrieved
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 data:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: number
   *                       employeeId:
   *                         type: number
   *                       type:
   *                         type: string
   *                         enum: [entry, exit]
   *                       timestamp:
   *                         type: string
   *                         format: date-time
   *                       createdAt:
   *                         type: string
   *                         format: date-time
   *                       updatedAt:
   *                         type: string
   *                         format: date-time
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       403:
   *         description: Forbidden - Delivery or Manager role required
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.get(
    '/history',
    authenticate,
    authorize(UserRole.DELIVERY, UserRole.MANAGER),
    timeClockController.getHistory.bind(timeClockController)
  );

  return router;
};
