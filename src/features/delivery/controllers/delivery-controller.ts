import { Response, NextFunction } from 'express';
import { DeliveryService } from '../services/delivery-service';
import { AuthRequest } from '../../../middleware/auth-middleware';

export class DeliveryController {
  private deliveryService: DeliveryService;

  constructor(deliveryService: DeliveryService = new DeliveryService()) {
    this.deliveryService = deliveryService;
  }

  async getDeliveryOrders(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const orders = await this.deliveryService.getDeliveryOrders();

      res.status(200).json(orders);
    } catch (error) {
      next(error);
    }
  }

  async getDeliveryOrderById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const orderId = req.params.id;

      const order = await this.deliveryService.getDeliveryOrderById(orderId);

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

      const orderId = req.params.id;
      const { status } = req.body;

      const order = await this.deliveryService.updateOrderStatus(orderId, status);

      res.status(200).json(order);
    } catch (error) {
      next(error);
    }
  }
}
