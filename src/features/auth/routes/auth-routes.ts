import { Router } from 'express';
import { AuthController } from '../controllers/auth-controller';

export const createAuthRoutes = (authController: AuthController = new AuthController()): Router => {
  const router = Router();

  router.post('/login', authController.login.bind(authController));

  return router;
};
