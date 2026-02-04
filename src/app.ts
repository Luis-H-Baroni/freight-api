import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler, notFoundHandler } from './middleware/error-middleware';
import { createAuthRoutes } from './features/auth/routes/auth-routes';
import { createUserRoutes } from './features/users/routes/user-routes';
import { createFreightRoutes } from './features/freight/routes/freight-routes';
import { createOrderRoutes } from './features/orders/routes/order-routes';
import { createPaymentRoutes } from './features/payments/routes/payment-routes';
import { createDeliveryRoutes } from './features/delivery/routes/delivery-routes';
import { createTimeClockRoutes } from './features/time-clock/routes/time-clock-routes';
import { createStatisticsRoutes } from './features/statistics/routes/statistics-routes';

export const createApp = (): Application => {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', createAuthRoutes());
  app.use('/api/users', createUserRoutes());
  app.use('/api/freight', createFreightRoutes());
  app.use('/api/orders', createOrderRoutes());
  app.use('/api/payments', createPaymentRoutes());
  app.use('/api/delivery', createDeliveryRoutes());
  app.use('/api/time-clock', createTimeClockRoutes());
  app.use('/api/statistics', createStatisticsRoutes());

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
