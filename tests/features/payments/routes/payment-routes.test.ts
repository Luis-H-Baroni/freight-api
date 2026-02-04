import request from 'supertest';
import express from 'express';
import { createPaymentRoutes } from '../../../../src/features/payments/routes/payment-routes';
import { authenticate } from '../../../../src/middleware/auth-middleware';

jest.mock('../../../../src/middleware/auth-middleware');

describe('Payment Routes', () => {
  let app: express.Application;
  let mockPaymentController: any;

  beforeEach(() => {
    mockPaymentController = {
      processPayment: jest.fn(async (req, res, _next) => {
        const requiredFields = ['orderId', 'paymentMethod'];
        const missingFields = requiredFields.filter((field) => !req.body[field]);

        if (missingFields.length > 0) {
          res.status(400).json({ error: `Missing required fields: ${missingFields.join(', ')}` });
          return;
        }

        res.status(200).json({
          success: true,
          message: 'Payment processed successfully',
          order: {
            id: 1,
            userId: 1,
            status: 'paid',
            paymentMethod: 'credit_card',
          },
        });
      }),
    };

    (authenticate as jest.Mock).mockImplementation((req, res, next) => next());

    app = express();
    app.use(express.json());
    app.use('/api/payments', createPaymentRoutes(mockPaymentController));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/payments/process', () => {
    it('should process payment', async () => {
      const response = await request(app).post('/api/payments/process').send({
        orderId: 1,
        paymentMethod: 'credit_card',
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should return 400 for missing fields', async () => {
      const response = await request(app).post('/api/payments/process').send({
        orderId: 1,
      });

      expect(response.status).toBe(400);
    });
  });
});
