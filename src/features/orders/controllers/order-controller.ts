import { Response, NextFunction } from 'express';
import { OrderService, CreateOrderData } from '../services/order-service';
import { AuthRequest } from '../../../middleware/auth-middleware';
import { sendSuccess } from '../../../utils/response-helpers';
import { UnauthorizedError } from '../../../utils/errors';

export class OrderController {
  private orderService: OrderService;

  constructor(orderService: OrderService = new OrderService()) {
    this.orderService = orderService;
  }

  async createOrder(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('User not authenticated');
      }

      const orderData: CreateOrderData = req.body;

      const order = await this.orderService.createOrder(req.userId, orderData);

      sendSuccess(res, order, 201, 'Order created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getOrders(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('User not authenticated');
      }

      const orders = await this.orderService.getOrdersByUserId(req.userId);

      sendSuccess(res, orders, 200);
    } catch (error) {
      next(error);
    }
  }

  async getOrderById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('User not authenticated');
      }

      const order = await this.orderService.getOrderById(req.userId, req.params.id);

      sendSuccess(res, order, 200);
    } catch (error) {
      next(error);
    }
  }

  async updateOrderStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('User not authenticated');
      }

      const { status } = req.body;

      const order = await this.orderService.updateOrderStatus(req.userId, req.params.id, status);

      sendSuccess(res, order, 200, 'Order status updated successfully');
    } catch (error) {
      next(error);
    }
  }
}
