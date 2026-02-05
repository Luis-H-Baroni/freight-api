import { Router } from 'express';
import { DeliveryController } from '../controllers/delivery-controller';
import { authenticate } from '../../../middleware/auth-middleware';
import { authorize } from '../../../middleware/role-middleware';
import { UserRole } from '../../../types';

export const createDeliveryRoutes = (
  deliveryController: DeliveryController = new DeliveryController()
): Router => {
  const router = Router();

  /**
   * @swagger
   * /api/delivery:
   *   get:
   *     tags:
   *       - Delivery
   *     summary: Get delivery orders
   *     description: Get all paid orders ready for delivery
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Delivery orders retrieved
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
   *                       userId:
   *                         type: number
   *                       originZipCode:
   *                         type: string
   *                       destinationZipCode:
   *                         type: string
   *                       senderName:
   *                         type: string
   *                       senderPhone:
   *                         type: string
   *                       status:
   *                         type: string
   *                         enum: [paid]
   *                       createdAt:
   *                         type: string
   *                         format: date-time
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       403:
   *         description: Forbidden - Delivery role required
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.get(
    '/',
    authenticate,
    authorize(UserRole.DELIVERY),
    deliveryController.getDeliveryOrders.bind(deliveryController)
  );

  /**
   * @swagger
   * /api/delivery/{id}:
   *   get:
   *     tags:
   *       - Delivery
   *     summary: Get delivery order by ID
   *     description: Get a specific delivery order by ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *     responses:
   *       200:
   *         description: Delivery order retrieved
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
   *                     id:
   *                       type: number
   *                     userId:
   *                       type: number
   *                     originZipCode:
   *                       type: string
   *                     destinationZipCode:
   *                       type: string
   *                     senderName:
   *                       type: string
   *                     senderPhone:
   *                       type: string
   *                     status:
   *                       type: string
   *                     createdAt:
   *                       type: string
   *                       format: date-time
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       403:
   *         description: Forbidden - Delivery role required
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       404:
   *         description: Order not found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.get(
    '/:id',
    authenticate,
    authorize(UserRole.DELIVERY),
    deliveryController.getDeliveryOrderById.bind(deliveryController)
  );

  /**
   * @swagger
   * /api/delivery/{id}:
   *   patch:
   *     tags:
   *       - Delivery
   *     summary: Update delivery order status
   *     description: Update the status of a delivery order
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - status
   *             properties:
   *               status:
   *                 $ref: '#/components/schemas/OrderStatus'
   *     responses:
   *       200:
   *         description: Order status updated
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
   *                     id:
   *                       type: number
   *                     userId:
   *                       type: number
   *                     originZipCode:
   *                       type: string
   *                     destinationZipCode:
   *                       type: string
   *                     weight:
   *                       type: number
   *                     freightType:
   *                       $ref: '#/components/schemas/FreightType'
   *                     distance:
   *                       type: number
   *                     price:
   *                       type: number
   *                     status:
   *                       $ref: '#/components/schemas/OrderStatus'
   *                     paymentMethod:
   *                       $ref: '#/components/schemas/PaymentMethod'
   *                     createdAt:
   *                       type: string
   *                       format: date-time
   *                     updatedAt:
   *                       type: string
   *                       format: date-time
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       403:
   *         description: Forbidden - Delivery role required
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       404:
   *         description: Order not found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.patch(
    '/:id',
    authenticate,
    authorize(UserRole.DELIVERY),
    deliveryController.updateOrderStatus.bind(deliveryController)
  );

  return router;
};
