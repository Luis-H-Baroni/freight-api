import { AppDataSource } from '../../../config/database';
import { OrderModel } from '../../orders/models/order-model';
import { OrderStatus } from '../../../types/enums';
import { AppError } from '../../../middleware/error-middleware';
import { ValidationService } from '../../../utils/validation-service';

export class DeliveryService {
  private orderRepository = AppDataSource.getRepository(OrderModel);
  private validationService: ValidationService;

  constructor(validationService?: ValidationService) {
    this.validationService = validationService || new ValidationService();
  }

  async getDeliveryOrders(): Promise<any[]> {
    const orders = await this.orderRepository.find({
      where: { status: OrderStatus.PAID },
      relations: ['user'],
    });

    const deliveryOrders = orders.map((order: any) => ({
      id: order.id,
      userId: order.userId,
      originZipCode: order.originZipCode,
      destinationZipCode: order.destinationZipCode,
      senderName: order.user?.name || '',
      senderPhone: order.user?.phone || '',
      status: order.status,
      createdAt: order.createdAt,
    }));

    return deliveryOrders;
  }

  async getDeliveryOrderById(orderId: number | string): Promise<any> {
    const parsedOrderId = typeof orderId === 'string' ? parseInt(orderId, 10) : orderId;

    if (isNaN(parsedOrderId)) {
      throw new AppError(400, 'Invalid order ID');
    }

    const order = await this.orderRepository.findOne({
      where: { id: parsedOrderId },
      relations: ['user'],
    });

    if (!order) {
      throw new AppError(404, 'Order not found');
    }

    return {
      id: order.id,
      userId: order.userId,
      originZipCode: order.originZipCode,
      destinationZipCode: order.destinationZipCode,
      senderName: (order as any).user?.name || '',
      senderPhone: (order as any).user?.phone || '',
      status: order.status,
      createdAt: order.createdAt,
    };
  }

  async updateOrderStatus(orderId: number | string, status: string): Promise<OrderModel> {
    const parsedOrderId = typeof orderId === 'string' ? parseInt(orderId, 10) : orderId;

    if (isNaN(parsedOrderId)) {
      throw new AppError(400, 'Invalid order ID');
    }

    this.validationService.validateRequiredFields({ status }, ['status']);

    const order = await this.orderRepository.findOne({
      where: { id: parsedOrderId },
    });

    if (!order) {
      throw new AppError(404, 'Order not found');
    }

    order.status = status as any;

    return this.orderRepository.save(order);
  }
}
