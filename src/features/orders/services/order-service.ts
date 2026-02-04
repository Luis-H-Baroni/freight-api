import { AppDataSource } from '../../../config/database';
import { OrderModel } from '../models/order-model';
import { FreightService } from '../../freight/services/freight-service';
import { FreightType } from '../../../types/enums';
import { OrderStatus } from '../../../types/enums';
import { AppError } from '../../../middleware/error-middleware';
import { logger } from '../../../utils/logger';
import { ValidationService } from '../../../utils/validation-service';

export interface CreateOrderData {
  originZipCode: string;
  destinationZipCode: string;
  weight: number;
  freightType: FreightType;
}

export class OrderService {
  private orderRepository = AppDataSource.getRepository(OrderModel);
  private freightService: FreightService;
  private validationService: ValidationService;

  constructor(freightService?: FreightService, validationService?: ValidationService) {
    this.freightService = freightService || new FreightService();
    this.validationService = validationService || new ValidationService();
  }

  async createOrder(userId: number, orderData: CreateOrderData): Promise<OrderModel> {
    const requiredFields: (keyof CreateOrderData)[] = [
      'originZipCode',
      'destinationZipCode',
      'weight',
      'freightType',
    ];
    this.validationService.validateRequiredFields(orderData, requiredFields);

    const freightCalculation = await this.freightService.calculateFreight(orderData);
    const weight =
      typeof freightCalculation.weight === 'string'
        ? parseFloat(freightCalculation.weight)
        : freightCalculation.weight;

    const order = this.orderRepository.create({
      userId,
      originZipCode: orderData.originZipCode,
      destinationZipCode: orderData.destinationZipCode,
      weight,
      freightType: orderData.freightType,
      distance: freightCalculation.distance,
      price: freightCalculation.price,
      status: OrderStatus.PENDING,
    });

    const savedOrder = await this.orderRepository.save(order);

    logger.info(`New order created`, {
      orderId: savedOrder.id,
      userId,
      price: savedOrder.price,
      freightType: savedOrder.freightType,
    });

    return savedOrder;
  }

  async getOrdersByUserId(userId: number): Promise<OrderModel[]> {
    const orders = await this.orderRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });

    logger.debug(`Fetched ${orders.length} orders for user`, { userId });

    return orders;
  }

  async getOrderById(userId: number, orderId: string | number): Promise<OrderModel> {
    const parsedOrderId = typeof orderId === 'string' ? parseInt(orderId) : orderId;

    if (isNaN(parsedOrderId)) {
      throw new AppError(400, 'Invalid order ID');
    }

    const order = await this.orderRepository.findOne({
      where: { id: parsedOrderId, userId },
    });

    if (!order) {
      logger.warn(`Order not found`, { orderId: parsedOrderId, userId });
      throw new AppError(404, 'Order not found');
    }

    return order;
  }

  async updateOrderStatus(
    userId: number,
    orderId: string | number,
    status: string
  ): Promise<OrderModel> {
    this.validationService.validateRequiredFields({ status }, ['status']);

    const order = await this.getOrderById(userId, orderId);

    order.status = status as OrderStatus;

    const updatedOrder = await this.orderRepository.save(order);

    logger.info(`Order status updated`, { orderId, userId, status: updatedOrder.status });

    return updatedOrder;
  }
}
