import { Router } from 'express';
import { UserController } from '../controllers/user-controller';
import { authenticate } from '../../../middleware/auth-middleware';

export const createUserRoutes = (userController: UserController = new UserController()): Router => {
  const router = Router();

  router.post('/register', userController.register.bind(userController));
  router.get('/me', authenticate, userController.getCurrentUser.bind(userController));
  router.put('/me', authenticate, userController.updateUser.bind(userController));

  return router;
};
