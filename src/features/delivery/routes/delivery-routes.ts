import { Router } from 'express';
import { DeliveryController } from '../controllers/delivery-controller';
import { authenticate } from '../../../middleware/auth-middleware';
import { authorize } from '../../../middleware/role-middleware';
import { UserRole } from '../../../types';

export const createDeliveryRoutes = (
  deliveryController: DeliveryController = new DeliveryController()
): Router => {
  const router = Router();

  router.get(
    '/',
    authenticate,
    authorize(UserRole.DELIVERY),
    deliveryController.getDeliveryOrders.bind(deliveryController)
  );
  router.get(
    '/:id',
    authenticate,
    authorize(UserRole.DELIVERY),
    deliveryController.getDeliveryOrderById.bind(deliveryController)
  );
  router.patch(
    '/:id',
    authenticate,
    authorize(UserRole.DELIVERY),
    deliveryController.updateOrderStatus.bind(deliveryController)
  );

  return router;
};
