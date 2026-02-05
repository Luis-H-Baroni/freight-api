import { Request, Response, NextFunction } from 'express';
import { DeliveryController } from '../../../../src/features/delivery/controllers/delivery-controller';
import { ValidationError, AppError, UnauthorizedError } from '../../../../src/utils/errors';

jest.mock('../../../../src/features/delivery/services/delivery-service');

describe('DeliveryController', () => {
  let deliveryController: DeliveryController;
  let mockDeliveryService: any;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockDeliveryService = {
      getDeliveryOrders: jest.fn(),
      getDeliveryOrderById: jest.fn(),
      updateOrderStatus: jest.fn(),
    };

    deliveryController = new DeliveryController(mockDeliveryService);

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

  describe('getDeliveryOrders', () => {
    it('should get delivery orders', async () => {
      const mockOrders = [{ id: 1, senderName: 'João Silva', senderPhone: '11999999999' }];
      mockDeliveryService.getDeliveryOrders.mockResolvedValue(mockOrders);

      await deliveryController.getDeliveryOrders(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockOrders,
      });
    });

    it('should return 401 if user not authenticated', async () => {
      (mockReq as any).userId = undefined;

      await deliveryController.getDeliveryOrders(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      expect(mockRes.status).not.toHaveBeenCalled();
    });
  });

  describe('getDeliveryOrderById', () => {
    it('should get delivery order by id', async () => {
      const mockOrder = { id: 1, senderName: 'João Silva', senderPhone: '11999999999' };
      (mockReq as any).params = { id: '1' };
      mockDeliveryService.getDeliveryOrderById.mockResolvedValue(mockOrder);

      await deliveryController.getDeliveryOrderById(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockOrder,
      });
    });

    it('should pass error to next for invalid order id', async () => {
      (mockReq as any).params = { id: 'invalid' };
      (mockReq as any).userId = 1;

      mockDeliveryService.getDeliveryOrderById.mockRejectedValue(
        new ValidationError('Invalid order ID')
      );

      await deliveryController.getDeliveryOrderById(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect(mockRes.status).not.toHaveBeenCalled();
    });
  });

  describe('updateOrderStatus', () => {
    it('should update order status', async () => {
      const mockOrder = { id: 1, senderName: 'João Silva', status: 'shipped' };
      (mockReq as any).params = { id: '1' };
      (mockReq as any).userId = 1;
      (mockReq as any).body = { status: 'shipped' };
      mockDeliveryService.updateOrderStatus.mockResolvedValue(mockOrder);

      await deliveryController.updateOrderStatus(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockOrder,
        message: 'Order status updated successfully',
      });
    });

    it('should return 401 if user not authenticated', async () => {
      (mockReq as any).userId = undefined;
      (mockReq as any).params = { id: '1' };
      (mockReq as any).body = { status: 'shipped' };

      await deliveryController.updateOrderStatus(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('should pass error to next for missing status', async () => {
      (mockReq as any).userId = 1;
      (mockReq as any).params = { id: '1' };
      (mockReq as any).body = {};

      mockDeliveryService.updateOrderStatus.mockRejectedValue(
        new Error('Missing required fields: status')
      );

      await deliveryController.updateOrderStatus(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
      expect(mockRes.status).not.toHaveBeenCalled();
    });
  });
});
