import { Response, NextFunction } from 'express';
import { PaymentService, ProcessPaymentData } from '../services/payment-service';
import { AuthRequest } from '../../../middleware/auth-middleware';
import { sendSuccess } from '../../../utils/response-helpers';
import { UnauthorizedError } from '../../../utils/errors';

export class PaymentController {
  private paymentService: PaymentService;

  constructor(paymentService: PaymentService = new PaymentService()) {
    this.paymentService = paymentService;
  }

  async processPayment(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('User not authenticated');
      }

      const paymentData: ProcessPaymentData = req.body;

      const order = await this.paymentService.processPayment(req.userId, paymentData);

      sendSuccess(res, order, 200, 'Payment processed successfully');
    } catch (error) {
      next(error);
    }
  }
}
