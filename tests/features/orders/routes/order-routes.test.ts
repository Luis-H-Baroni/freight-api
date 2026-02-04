import request from 'supertest';
import express from 'express';
import { createOrderRoutes } from '../../../../src/features/orders/routes/order-routes';
import { authenticate } from '../../../../src/middleware/auth-middleware';

jest.mock('../../../../src/middleware/auth-middleware');

describe('Order Routes', () => {
  let app: express.Application;
  let mockOrderController: any;

  beforeEach(() => {
    mockOrderController = {
      createOrder: jest.fn(async (req, res, _next) => {
        res.status(201).json({
          id: 1,
          userId: 1,
          originZipCode: '01310100',
          destinationZipCode: '20040002',
          weight: 2.5,
          freightType: 'Normal',
          distance: 360,
          price: 905,
          status: 'pending',
        });
      }),
      getOrders: jest.fn(async (req, res, _next) => {
        res.status(200).json([{ id: 1, userId: 1, status: 'pending' }]);
      }),
      getOrderById: jest.fn(async (req, res, _next) => {
        res.status(200).json({ id: 1, userId: 1, status: 'pending' });
      }),
      updateOrderStatus: jest.fn(async (req, res, _next) => {
        res.status(200).json({ id: 1, userId: 1, status: 'paid' });
      }),
    };

    (authenticate as jest.Mock).mockImplementation((req, res, next) => next());

    app = express();
    app.use(express.json());
    app.use('/api/orders', createOrderRoutes(mockOrderController));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/orders', () => {
    it('should create order', async () => {
      const response = await request(app).post('/api/orders').send({
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: 'Normal',
      });

      expect(response.status).toBe(201);
      expect(response.body.id).toBe(1);
    });
  });

  describe('GET /api/orders', () => {
    it('should get user orders', async () => {
      const response = await request(app).get('/api/orders');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /api/orders/:id', () => {
    it('should get order by id', async () => {
      const response = await request(app).get('/api/orders/1');

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(1);
    });
  });

  describe('PUT /api/orders/:id/status', () => {
    it('should update order status', async () => {
      const response = await request(app).put('/api/orders/1/status').send({ status: 'paid' });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('paid');
    });
  });
});
