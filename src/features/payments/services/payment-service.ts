import { AppDataSource } from '../../../config/database';
import { OrderModel } from '../../orders/models/order-model';
import { PaymentMethod, OrderStatus } from '../../../types';
import { ValidationError, NotFoundError, Logger } from '../../../utils';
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
    this.validationService.validateRequiredFields(
      paymentData as unknown as Record<string, unknown>,
      ['orderId', 'paymentMethod']
    );

    const orderId = this.validationService.validateOrderIdValue(paymentData.orderId);

    const order = await this.orderRepository.findOne({
      where: { id: orderId, userId },
    });

    if (!order) {
      Logger.warn('Payment failed: Order not found', { orderId, userId });
      throw new NotFoundError('Order not found');
    }

    const payableStatuses = [OrderStatus.PENDING, OrderStatus.CONFIRMED];
    if (!payableStatuses.includes(order.status)) {
      Logger.warn('Payment failed: Invalid order status', {
        orderId,
        status: order.status,
      });
      throw new ValidationError('Order cannot be paid', {
        currentStatus: order.status,
        payableStatuses,
      });
    }

    order.status = OrderStatus.PAID;
    order.paymentMethod = paymentData.paymentMethod;

    const paidOrder = await this.orderRepository.save(order);

    Logger.info('Payment processed successfully', {
      orderId: paidOrder.id,
      userId,
      paymentMethod: paidOrder.paymentMethod,
      amount: paidOrder.price,
    });

    return paidOrder;
  }
}
