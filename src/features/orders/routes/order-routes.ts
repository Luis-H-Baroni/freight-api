import { Router } from 'express';
import { OrderController } from '../controllers/order-controller';
import { authenticate } from '../../../middleware/auth-middleware';

export const createOrderRoutes = (
  orderController: OrderController = new OrderController()
): Router => {
  const router = Router();

  /**
   * @swagger
   * /api/orders:
   *   post:
   *     tags:
   *       - Orders
   *     summary: Create order
   *     description: Create a new order with freight calculation
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - originZipCode
   *               - destinationZipCode
   *               - weight
   *               - freightType
   *             properties:
   *               originZipCode:
   *                 type: string
   *               destinationZipCode:
   *                 type: string
   *               weight:
   *                 type: number
   *               freightType:
   *                 $ref: '#/components/schemas/FreightType'
   *     responses:
   *       201:
   *         description: Order created successfully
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
   */
  router.post('/', authenticate, orderController.createOrder.bind(orderController));

  /**
   * @swagger
   * /api/orders:
   *   get:
   *     tags:
   *       - Orders
   *     summary: Get user orders
   *     description: Get all orders for the authenticated user
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Orders retrieved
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
   *                       weight:
   *                         type: number
   *                       freightType:
   *                         $ref: '#/components/schemas/FreightType'
   *                       distance:
   *                         type: number
   *                       price:
   *                         type: number
   *                       status:
   *                         $ref: '#/components/schemas/OrderStatus'
   *                       paymentMethod:
   *                         $ref: '#/components/schemas/PaymentMethod'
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
   */
  router.get('/', authenticate, orderController.getOrders.bind(orderController));

  /**
   * @swagger
   * /api/orders/{id}:
   *   get:
   *     tags:
   *       - Orders
   *     summary: Get order by ID
   *     description: Get a specific order by ID for the authenticated user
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
   *         description: Order retrieved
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
   *       404:
   *         description: Order not found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.get('/:id', authenticate, orderController.getOrderById.bind(orderController));

  /**
   * @swagger
   * /api/orders/{id}/status:
   *   patch:
   *     tags:
   *       - Orders
   *     summary: Update order status
   *     description: Update the status of an order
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
   *       404:
   *         description: Order not found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.patch(
    '/:id/status',
    authenticate,
    orderController.updateOrderStatus.bind(orderController)
  );

  return router;
};
