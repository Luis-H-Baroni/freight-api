import { AppDataSource } from '../../../config/database';
import { OrderModel } from '../../orders/models/order-model';
import { PaymentMethod } from '../../../types/enums';
import { OrderStatus } from '../../../types/enums';
import { AppError } from '../../../middleware/error-middleware';
import { logger } from '../../../utils/logger';
import { ValidationService } from '../../../utils/validation-service';

export interface ProcessPaymentData {
  orderId: number | string;
  paymentMethod: PaymentMethod;
}

export class PaymentService {
  private orderRepository = AppDataSource.getRepository(OrderModel);
  private validationService: ValidationService;

  constructor(validationService?: ValidationService) {
    this.validationService = validationService || new ValidationService();
  }

  async processPayment(userId: number, paymentData: ProcessPaymentData): Promise<OrderModel> {
    this.validationService.validateRequiredFields(paymentData, ['orderId', 'paymentMethod']);

    const orderId =
      typeof paymentData.orderId === 'string'
        ? parseInt(paymentData.orderId, 10)
        : paymentData.orderId;

    if (isNaN(orderId)) {
      throw new AppError(400, 'Invalid order ID');
    }

    const order = await this.orderRepository.findOne({
      where: { id: orderId, userId },
    });

    if (!order) {
      logger.warn(`Payment failed - order not found`, { orderId, userId });
      throw new AppError(404, 'Order not found');
    }

    if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.CONFIRMED) {
      logger.warn(`Payment failed - invalid order status`, {
        orderId,
        status: order.status,
      });
      throw new AppError(400, 'Order cannot be paid');
    }

    order.status = OrderStatus.PAID;
    order.paymentMethod = paymentData.paymentMethod;

    const paidOrder = await this.orderRepository.save(order);

    logger.info(`Payment processed successfully`, {
      orderId: paidOrder.id,
      userId,
      paymentMethod: paidOrder.paymentMethod,
      amount: paidOrder.price,
    });

    return paidOrder;
  }
}
