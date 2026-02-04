import { Router } from 'express';
import { OrderController } from '../controllers/order-controller';
import { authenticate } from '../../../middleware/auth-middleware';

export const createOrderRoutes = (
  orderController: OrderController = new OrderController()
): Router => {
  const router = Router();

  router.post('/', authenticate, orderController.createOrder.bind(orderController));
  router.get('/', authenticate, orderController.getOrders.bind(orderController));
  router.get('/:id', authenticate, orderController.getOrderById.bind(orderController));
  router.patch(
    '/:id/status',
    authenticate,
    orderController.updateOrderStatus.bind(orderController)
  );

  return router;
};
