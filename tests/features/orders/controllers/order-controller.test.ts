import { Request, Response, NextFunction } from 'express';
import { OrderController } from '../../../../src/features/orders/controllers/order-controller';
import { OrderStatus } from '../../../../src/types/enums';
import { ValidationError, AppError, UnauthorizedError } from '../../../../src/utils/errors';

jest.mock('../../../../src/features/orders/services/order-service');

describe('OrderController', () => {
  let orderController: OrderController;
  let mockOrderService: any;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockOrderService = {
      createOrder: jest.fn(),
      getOrdersByUserId: jest.fn(),
      getOrderById: jest.fn(),
      updateOrderStatus: jest.fn(),
    };

    orderController = new OrderController(mockOrderService);

    mockReq = {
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

  describe('createOrder', () => {
    it('should create order successfully', async () => {
      const orderData = {
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: 'Normal',
      };

      mockReq.body = orderData;
      (mockReq as any).userId = 1;

      const mockOrder = {
        id: 1,
        userId: 1,
        ...orderData,
        distance: 360,
        price: 905,
        status: OrderStatus.PENDING,
      };
      mockOrderService.createOrder.mockResolvedValue(mockOrder);

      await orderController.createOrder(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockOrder,
        message: 'Order created successfully',
      });
    });

    it('should return 401 if user not authenticated', async () => {
      (mockReq as any).userId = undefined;
      mockReq.body = {};

      await orderController.createOrder(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('should pass error for missing fields', async () => {
      (mockReq as any).userId = 1;
      mockReq.body = { originZipCode: '01310100' };
      mockOrderService.createOrder.mockRejectedValue(
        new ValidationError('Missing required fields: destinationZipCode, weight, freightType')
      );

      await orderController.createOrder(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect((mockNext as any).mock.calls[0][0]).toBeInstanceOf(AppError);
      expect((mockNext as any).mock.calls[0][0].message).toBe(
        'Missing required fields: destinationZipCode, weight, freightType'
      );
    });
  });

  describe('getOrders', () => {
    it('should get user orders', async () => {
      (mockReq as any).userId = 1;
      const mockOrders = [{ id: 1, userId: 1 }];
      mockOrderService.getOrdersByUserId.mockResolvedValue(mockOrders);

      await orderController.getOrders(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockOrders,
      });
    });

    it('should return 401 if user not authenticated', async () => {
      (mockReq as any).userId = undefined;

      await orderController.getOrders(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      expect(mockRes.status).not.toHaveBeenCalled();
    });
  });

  describe('getOrderById', () => {
    it('should get order by id', async () => {
      (mockReq as any).userId = 1;
      mockReq.params = { id: '1' };
      const mockOrder = { id: 1, userId: 1 };
      mockOrderService.getOrderById.mockResolvedValue(mockOrder);

      await orderController.getOrderById(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockOrder,
      });
    });

    it('should pass error for invalid order id', async () => {
      (mockReq as any).userId = 1;
      mockReq.params = { id: 'invalid' };
      mockOrderService.getOrderById.mockRejectedValue(new ValidationError('Invalid order ID'));

      await orderController.getOrderById(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect((mockNext as any).mock.calls[0][0]).toBeInstanceOf(AppError);
      expect((mockNext as any).mock.calls[0][0].message).toBe('Invalid order ID');
    });
  });

  describe('updateOrderStatus', () => {
    it('should update order status', async () => {
      (mockReq as any).userId = 1;
      mockReq.params = { id: '1' };
      mockReq.body = { status: 'paid' };
      const mockOrder = { id: 1, userId: 1, status: OrderStatus.PAID };
      mockOrderService.updateOrderStatus.mockResolvedValue(mockOrder);

      await orderController.updateOrderStatus(mockReq as any, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: mockOrder,
        message: 'Order status updated successfully',
      });
    });

    it('should pass error for missing status', async () => {
      (mockReq as any).userId = 1;
      mockReq.params = { id: '1' };
      mockReq.body = {};
      mockOrderService.updateOrderStatus.mockRejectedValue(
        new ValidationError('Missing required fields: status')
      );

      await orderController.updateOrderStatus(mockReq as any, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect((mockNext as any).mock.calls[0][0]).toBeInstanceOf(AppError);
      expect((mockNext as any).mock.calls[0][0].message).toBe('Missing required fields: status');
    });
  });
});
