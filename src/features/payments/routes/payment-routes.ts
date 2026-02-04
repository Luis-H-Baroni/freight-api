import { Router } from 'express';
import { PaymentController } from '../controllers/payment-controller';
import { authenticate } from '../../../middleware/auth-middleware';

export const createPaymentRoutes = (
  paymentController: PaymentController = new PaymentController()
): Router => {
  const router = Router();

  router.post('/process', authenticate, paymentController.processPayment.bind(paymentController));

  return router;
};
