import { AppDataSource } from '../../../config/database';
import { OrderModel } from '../models/order-model';
import { FreightService } from '../../freight/services/freight-service';
import { FreightType, OrderStatus } from '../../../types';
import { NotFoundError, Logger } from '../../../utils';
import { ValidationService } from '../../../utils/validation-service';
import { UserService } from '../../users/services/user-service';

export interface CreateOrderData {
  originZipCode: string;
  destinationZipCode: string;
  weight: number;
  freightType: FreightType;
}

export class OrderService {
  private orderRepository = AppDataSource.getRepository(OrderModel);
  private userService: UserService;
  private freightService: FreightService;
  private validationService: ValidationService;

  constructor(
    freightService?: FreightService,
    validationService?: ValidationService,
    userService?: UserService
  ) {
    this.freightService = freightService || new FreightService();
    this.validationService = validationService || new ValidationService();
    this.userService = userService || new UserService();
  }

  async createOrder(userId: number, orderData: CreateOrderData): Promise<OrderModel> {
    const requiredFields: (keyof CreateOrderData)[] = [
      'originZipCode',
      'destinationZipCode',
      'weight',
      'freightType',
    ];
    this.validationService.validateRequiredFields(
      orderData as unknown as Record<string, unknown>,
      requiredFields
    );

    const existingUser = await this.userService.getUserById(userId);
    if (!existingUser) {
      Logger.warn('User not found when creating order', { userId });
      throw new NotFoundError('User not found');
    }

    const freightCalculation = await this.freightService.calculateFreight(orderData);
    const weight =
      typeof freightCalculation.weight === 'number'
        ? freightCalculation.weight
        : parseFloat(freightCalculation.weight);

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

    Logger.info('New order created', {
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
      order: { createdAt: 'DESC' as 'ASC' | 'DESC' },
    });

    Logger.debug('Fetched orders for user', {
      userId,
      count: orders.length,
    });

    return orders;
  }

  async getOrderById(userId: number, orderId: string | number): Promise<OrderModel> {
    const parsedOrderId = this.validationService.validateOrderIdValue(orderId);

    const order = await this.orderRepository.findOne({
      where: { id: parsedOrderId, userId },
    });

    if (!order) {
      Logger.warn('Order not found', { orderId: parsedOrderId, userId });
      throw new NotFoundError('Order not found');
    }

    return order;
  }

  async updateOrderStatus(
    userId: number,
    orderId: string | number,
    status: string
  ): Promise<OrderModel> {
    this.validationService.validateRequiredFields({ status }, ['status']);
    this.validationService.validateOrderStatus(status);

    const order = await this.getOrderById(userId, orderId);

    order.status = status as OrderStatus;

    const updatedOrder = await this.orderRepository.save(order);

    Logger.info('Order status updated', {
      orderId,
      userId,
      status: updatedOrder.status,
    });

    return updatedOrder;
  }
}
