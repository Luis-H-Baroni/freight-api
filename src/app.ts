import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { errorHandler, notFoundHandler } from './middleware/error-middleware';
import { requestLogger, requestId } from './middleware/request-logger';
import { createAuthRoutes } from './features/auth/routes/auth-routes';
import { createUserRoutes } from './features/users/routes/user-routes';
import { createFreightRoutes } from './features/freight/routes/freight-routes';
import { createOrderRoutes } from './features/orders/routes/order-routes';
import { createPaymentRoutes } from './features/payments/routes/payment-routes';
import { createDeliveryRoutes } from './features/delivery/routes/delivery-routes';
import { createTimeClockRoutes } from './features/time-clock/routes/time-clock-routes';
import { createStatisticsRoutes } from './features/statistics/routes/statistics-routes';
import { sendSuccess } from './utils';
import { swaggerSpec } from './config/swagger';

export const createApp = (): Application => {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use(requestId);
  app.use(requestLogger);

  app.get('/health', (req: Request, res: Response) => {
    sendSuccess(
      res,
      {
        status: 'ok',
        timestamp: new Date().toISOString(),
        requestId: req.id,
      },
      200
    );
  });

  app.use('/api/auth', createAuthRoutes());
  app.use('/api/users', createUserRoutes());
  app.use('/api/freight', createFreightRoutes());
  app.use('/api/orders', createOrderRoutes());
  app.use('/api/payments', createPaymentRoutes());
  app.use('/api/delivery', createDeliveryRoutes());
  app.use('/api/time-clock', createTimeClockRoutes());
  app.use('/api/statistics', createStatisticsRoutes());

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
