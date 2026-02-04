import { AppDataSource } from '../../../config/database';
import { OrderModel } from '../../orders/models/order-model';
import { OrderStatus } from '../../../types';
import { NotFoundError, Logger } from '../../../utils';
import { ValidationService } from '../../../utils/validation-service';

export interface DeliveryOrder {
  id: number;
  userId: number;
  originZipCode: string;
  destinationZipCode: string;
  senderName: string;
  senderPhone: string;
  status: OrderStatus;
  createdAt: Date;
}

export class DeliveryService {
  private orderRepository = AppDataSource.getRepository(OrderModel);
  private validationService: ValidationService;

  constructor(validationService?: ValidationService) {
    this.validationService = validationService || new ValidationService();
  }

  async getDeliveryOrders(): Promise<DeliveryOrder[]> {
    const orders = await this.orderRepository.find({
      where: { status: OrderStatus.PAID },
      relations: ['user'],
    });

    const deliveryOrders: DeliveryOrder[] = orders.map((order) => ({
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

  async getDeliveryOrderById(orderId: number | string): Promise<DeliveryOrder> {
    const parsedOrderId = this.validationService.validateOrderIdValue(orderId);

    const order = await this.orderRepository.findOne({
      where: { id: parsedOrderId },
      relations: ['user'],
    });

    if (!order) {
      throw new NotFoundError('Order not found');
    }

    return {
      id: order.id,
      userId: order.userId,
      originZipCode: order.originZipCode,
      destinationZipCode: order.destinationZipCode,
      senderName: order.user?.name || '',
      senderPhone: order.user?.phone || '',
      status: order.status,
      createdAt: order.createdAt,
    };
  }

  async updateOrderStatus(orderId: number | string, status: string): Promise<OrderModel> {
    const parsedOrderId = this.validationService.validateOrderIdValue(orderId);

    this.validationService.validateRequiredFields({ status }, ['status']);
    this.validationService.validateOrderStatus(status);

    const order = await this.orderRepository.findOne({
      where: { id: parsedOrderId },
    });

    if (!order) {
      throw new NotFoundError('Order not found');
    }

    order.status = status as OrderStatus;

    const updatedOrder = await this.orderRepository.save(order);

    Logger.info('Order status updated', {
      orderId: updatedOrder.id,
      status: updatedOrder.status,
    });

    return updatedOrder;
  }
}
