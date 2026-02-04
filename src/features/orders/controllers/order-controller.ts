import { Response, NextFunction } from 'express';
import { OrderService, CreateOrderData } from '../services/order-service';
import { AuthRequest } from '../../../middleware/auth-middleware';

export class OrderController {
  private orderService: OrderService;

  constructor(orderService: OrderService = new OrderService()) {
    this.orderService = orderService;
  }

  async createOrder(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const orderData: CreateOrderData = req.body;

      const order = await this.orderService.createOrder(req.userId, orderData);

      res.status(201).json(order);
    } catch (error) {
      next(error);
    }
  }

  async getOrders(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const orders = await this.orderService.getOrdersByUserId(req.userId);

      res.status(200).json(orders);
    } catch (error) {
      next(error);
    }
  }

  async getOrderById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const order = await this.orderService.getOrderById(req.userId, req.params.id);

      res.status(200).json(order);
    } catch (error) {
      next(error);
    }
  }

  async updateOrderStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const { status } = req.body;

      const order = await this.orderService.updateOrderStatus(req.userId, req.params.id, status);

      res.status(200).json(order);
    } catch (error) {
      next(error);
    }
  }
}
