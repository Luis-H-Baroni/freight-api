import { Response, NextFunction } from 'express';
import { PaymentService, ProcessPaymentData } from '../services/payment-service';
import { AuthRequest } from '../../../middleware/auth-middleware';

export class PaymentController {
  private paymentService: PaymentService;

  constructor(paymentService: PaymentService = new PaymentService()) {
    this.paymentService = paymentService;
  }

  async processPayment(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const paymentData: ProcessPaymentData = req.body;

      const order = await this.paymentService.processPayment(req.userId, paymentData);

      res.status(200).json({
        success: true,
        message: 'Payment processed successfully',
        order,
      });
    } catch (error) {
      next(error);
    }
  }
}
