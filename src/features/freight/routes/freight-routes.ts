import { Router } from 'express';
import { FreightController } from '../controllers/freight-controller';

export const createFreightRoutes = (
  freightController: FreightController = new FreightController()
): Router => {
  const router = Router();

  router.post('/calculate', freightController.calculateFreight.bind(freightController));
  router.get('/types', freightController.getFreightTypes.bind(freightController));

  return router;
};
