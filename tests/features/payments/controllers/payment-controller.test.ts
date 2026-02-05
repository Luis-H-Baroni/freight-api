import { Request, Response, NextFunction } from 'express';
import { PaymentController } from '../../../../src/features/payments/controllers/payment-controller';
import { UnauthorizedError } from '../../../../src/utils/errors';

jest.mock('../../../../src/features/payments/services/payment-service');

describe('PaymentController', () => {
  let paymentController: PaymentController;
  let mockPaymentService: any;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockPaymentService = {
      processPayment: jest.fn(),
    };

    paymentController = new PaymentController(mockPaymentService);

    mockReq = {
      userId: 1,
      params: {},
      body: {},
    } as any;
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('processPayment', () => {
    it('should process payment successfully', async () => {
      const paymentData = {
        orderId: 1,
        paymentMethod: 'credit_card',
      };

      mockReq.body = paymentData;
      (mockReq as any).userId = 1;

      const mockOrder = { id: 1, userId: 1, status: 'paid', paymentMethod: 'credit_card' };
      mockPaymentService.processPayment.mockResolvedValue(mockOrder);

      await paymentController.processPayment(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockOrder,
        message: 'Payment processed successfully',
      });
    });

    it('should return 401 if user not authenticated', async () => {
      (mockReq as any).userId = undefined;
      mockReq.body = {};

      await paymentController.processPayment(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('should pass error to next for missing fields', async () => {
      (mockReq as any).userId = 1;
      mockReq.body = { orderId: 1 };

      mockPaymentService.processPayment.mockRejectedValue(
        new Error('Missing required fields: paymentMethod')
      );

      await paymentController.processPayment(mockReq as any, mockRes as Response, mockNext);

      expect(mockPaymentService.processPayment).toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalled();
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('should pass error to next for invalid order id', async () => {
      (mockReq as any).userId = 1;
      mockReq.body = { paymentMethod: 'credit_card', orderId: 'invalid' };

      const appError = new (require('../../../../src/middleware/error-middleware').AppError)(
        400,
        'Invalid order ID'
      );
      mockPaymentService.processPayment.mockRejectedValue(appError);

      await paymentController.processPayment(mockReq as any, mockRes as Response, mockNext);

      expect(mockPaymentService.processPayment).toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalledWith(appError);
      expect(mockRes.status).not.toHaveBeenCalled();
    });
  });
});
