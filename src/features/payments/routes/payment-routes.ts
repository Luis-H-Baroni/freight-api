import { Router } from 'express';
import { PaymentController } from '../controllers/payment-controller';
import { authenticate } from '../../../middleware/auth-middleware';

export const createPaymentRoutes = (
  paymentController: PaymentController = new PaymentController()
): Router => {
  const router = Router();

  /**
   * @swagger
   * /api/payments/process:
   *   post:
   *     tags:
   *       - Payments
   *     summary: Process payment
   *     description: Process payment for an order
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - orderId
   *               - paymentMethod
   *             properties:
   *               orderId:
   *                 type: number
   *               paymentMethod:
   *                 $ref: '#/components/schemas/PaymentMethod'
   *     responses:
   *       200:
   *         description: Payment processed successfully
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
   *                       type: string
   *                       enum: [paid]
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
  router.post('/process', authenticate, paymentController.processPayment.bind(paymentController));

  return router;
};
