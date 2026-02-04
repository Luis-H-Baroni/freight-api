import request from 'supertest';
import express from 'express';
import { createDeliveryRoutes } from '../../../../src/features/delivery/routes/delivery-routes';
import { authenticate } from '../../../../src/middleware/auth-middleware';
import { authorize } from '../../../../src/middleware/role-middleware';

jest.mock('../../../../src/middleware/auth-middleware');
jest.mock('../../../../src/middleware/role-middleware');

describe('Delivery Routes', () => {
  let app: express.Application;
  let mockDeliveryController: any;

  beforeEach(() => {
    mockDeliveryController = {
      getDeliveryOrders: jest.fn(async (req: any, res: any, _next: any) => {
        res.status(200).json([{ id: 1, senderName: 'João Silva', senderPhone: '11999999999' }]);
      }),
      getDeliveryOrderById: jest.fn(async (req: any, res: any, _next: any) => {
        res.status(200).json({
          id: 1,
          senderName: 'João Silva',
          senderPhone: '11999999999',
        });
      }),
      updateOrderStatus: jest.fn(async (req: any, res: any, _next: any) => {
        res.status(200).json({
          id: 1,
          senderName: 'João Silva',
          status: 'shipped',
        });
      }),
    };

    (authenticate as jest.Mock).mockImplementation((req: any, res: any, next: any) => next());
    (authorize as jest.Mock).mockImplementation(() => (req: any, res: any, next: any) => next());

    app = express();
    app.use(express.json());
    app.use('/api/delivery', createDeliveryRoutes(mockDeliveryController));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/delivery/orders', () => {
    it('should get delivery orders', async () => {
      const response = await request(app).get('/api/delivery/orders');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /api/delivery/orders/:id', () => {
    it('should get delivery order by id', async () => {
      const response = await request(app).get('/api/delivery/orders/1');

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(1);
    });
  });

  describe('PUT /api/delivery/orders/:id/status', () => {
    it('should update order status', async () => {
      const response = await request(app)
        .put('/api/delivery/orders/1/status')
        .send({ status: 'shipped' });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('shipped');
    });
  });
});
