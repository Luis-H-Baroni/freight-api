import { Router } from 'express';
import { DeliveryController } from '../controllers/delivery-controller';
import { authenticate } from '../../../middleware/auth-middleware';
import { authorize } from '../../../middleware/role-middleware';
import { UserRole } from '../../../types/enums';

export const createDeliveryRoutes = (
  deliveryController: DeliveryController = new DeliveryController()
): Router => {
  const router = Router();

  router.get(
    '/orders',
    authenticate,
    authorize(UserRole.DELIVERY),
    deliveryController.getDeliveryOrders.bind(deliveryController)
  );
  router.get(
    '/orders/:id',
    authenticate,
    authorize(UserRole.DELIVERY),
    deliveryController.getDeliveryOrderById.bind(deliveryController)
  );
  router.put(
    '/orders/:id/status',
    authenticate,
    authorize(UserRole.DELIVERY),
    deliveryController.updateOrderStatus.bind(deliveryController)
  );

  return router;
};
