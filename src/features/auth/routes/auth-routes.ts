import { Router } from 'express';
import { AuthController } from '../controllers/auth-controller';

export const createAuthRoutes = (authController: AuthController = new AuthController()): Router => {
  const router = Router();

  /**
   * @swagger
   * /api/auth/login:
   *   post:
   *     tags:
   *       - Authentication
   *     summary: Login user
   *     description: Authenticate user with email/identifier and password
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - identifier
   *               - password
   *               - type
   *             properties:
   *               identifier:
   *                 type: string
   *                 description: User email
   *               password:
   *                 type: string
   *                 format: password
   *               type:
   *                 type: string
   *                 enum: [user, employee]
   *     responses:
   *       200:
   *         description: Login successful
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   properties:
   *                     token:
   *                       type: string
   *                     user:
   *                       $ref: '#/components/schemas/User'
   *       401:
   *         description: Invalid credentials
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.post('/login', authController.login.bind(authController));

  return router;
};
