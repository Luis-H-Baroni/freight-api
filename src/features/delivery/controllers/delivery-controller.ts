import { Response, NextFunction } from 'express';
import { DeliveryService } from '../services/delivery-service';
import { AuthRequest } from '../../../middleware/auth-middleware';
import { sendSuccess } from '../../../utils/response-helpers';
import { UnauthorizedError } from '../../../utils/errors';

export class DeliveryController {
  private deliveryService: DeliveryService;

  constructor(deliveryService: DeliveryService = new DeliveryService()) {
    this.deliveryService = deliveryService;
  }

  async getDeliveryOrders(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('User not authenticated');
      }

      const orders = await this.deliveryService.getDeliveryOrders();

      sendSuccess(res, orders, 200);
    } catch (error) {
      next(error);
    }
  }

  async getDeliveryOrderById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.userId) {
        throw new UnauthorizedError('User not authenticated');
      }

      const orderId = req.params.id;

      const order = await this.deliveryService.getDeliveryOrderById(orderId);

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

      const orderId = req.params.id;
      const { status } = req.body;

      const order = await this.deliveryService.updateOrderStatus(orderId, status);

      sendSuccess(res, order, 200, 'Order status updated successfully');
    } catch (error) {
      next(error);
    }
  }
}
