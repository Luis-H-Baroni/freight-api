import {
  OrderService,
  CreateOrderData,
} from '../../../../src/features/orders/services/order-service';
import { AppDataSource } from '../../../../src/config/database';
import { FreightType } from '../../../../src/types/enums';
import { OrderStatus } from '../../../../src/types/enums';
import { ValidationError, NotFoundError } from '../../../../src/utils/errors';
import { FreightService } from '../../../../src/features/freight/services/freight-service';
import { UserService } from '../../../../src/features/users/services/user-service';

jest.mock('../../../../src/config/database', () => ({
  AppDataSource: {
    getRepository: jest.fn(),
  },
}));

jest.mock('../../../../src/features/freight/services/freight-service');
jest.mock('../../../../src/features/users/services/user-service');

describe('OrderService', () => {
  let orderService: OrderService;
  let mockOrderRepository: any;
  let mockFreightService: any;
  let mockUserService: any;

  beforeEach(() => {
    mockOrderRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
    };

    mockFreightService = {
      calculateFreight: jest.fn(),
    };

    mockUserService = {
      getUserById: jest.fn(),
    };

    (AppDataSource.getRepository as jest.Mock).mockReturnValue(mockOrderRepository);
    (FreightService.prototype.constructor as jest.Mock).mockImplementation(() => ({
      calculateFreight: mockFreightService.calculateFreight,
    }));
    (UserService.prototype.constructor as jest.Mock).mockImplementation(() => ({
      getUserById: mockUserService.getUserById,
    }));

    orderService = new OrderService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createOrder', () => {
    it('should create order successfully', async () => {
      const orderData: CreateOrderData = {
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: FreightType.Normal,
      };

      const mockFreightResult = {
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        weight: 2.5,
        freightType: FreightType.Normal,
        distance: 360,
        price: 905,
        originData: { city: 'São Paulo', state: 'SP' },
        destinationData: { city: 'Rio de Janeiro', state: 'RJ' },
      };

      mockFreightService.calculateFreight.mockResolvedValue(mockFreightResult);
      mockUserService.getUserById.mockResolvedValue({ id: 1, name: 'Test User' });

      const mockSavedOrder = {
        id: 1,
        userId: 1,
        ...orderData,
        distance: mockFreightResult.distance,
        price: mockFreightResult.price,
        status: OrderStatus.PENDING,
      };

      mockOrderRepository.create.mockReturnValue(mockSavedOrder);
      mockOrderRepository.save.mockResolvedValue(mockSavedOrder);

      const result = await orderService.createOrder(1, orderData);

      expect(result).toEqual(mockSavedOrder);
      expect(mockFreightService.calculateFreight).toHaveBeenCalledWith(orderData);
    });

    it('should throw error for missing required fields', async () => {
      const orderData = {
        originZipCode: '01310100',
      } as CreateOrderData;

      await expect(orderService.createOrder(1, orderData)).rejects.toThrow(
        new ValidationError('Missing required fields: destinationZipCode, weight, freightType')
      );
    });
  });

  describe('getOrdersByUserId', () => {
    it('should get orders by user id', async () => {
      const mockOrders = [
        { id: 1, userId: 1, status: OrderStatus.PENDING },
        { id: 2, userId: 1, status: OrderStatus.PAID },
      ];

      mockOrderRepository.find.mockResolvedValue(mockOrders);

      const result = await orderService.getOrdersByUserId(1);

      expect(result).toEqual(mockOrders);
      expect(mockOrderRepository.find).toHaveBeenCalledWith({
        where: { userId: 1 },
        order: { createdAt: 'DESC' as any },
      });
    });
  });

  describe('getOrderById', () => {
    it('should get order by id', async () => {
      const mockOrder = { id: 1, userId: 1, status: OrderStatus.PENDING };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);

      const result = await orderService.getOrderById(1, 1);

      expect(result).toEqual(mockOrder);
      expect(mockOrderRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, userId: 1 },
      });
    });

    it('should get order by id string', async () => {
      const mockOrder = { id: 1, userId: 1, status: OrderStatus.PENDING };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);

      const result = await orderService.getOrderById(1, '1');

      expect(result).toEqual(mockOrder);
      expect(mockOrderRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, userId: 1 },
      });
    });

    it('should throw error for invalid order id', async () => {
      await expect(orderService.getOrderById(1, 'invalid')).rejects.toThrow(
        new ValidationError('Invalid order ID')
      );
    });

    it('should throw error if order not found', async () => {
      mockOrderRepository.findOne.mockResolvedValue(null);

      await expect(orderService.getOrderById(1, 1)).rejects.toThrow(
        new NotFoundError('Order not found')
      );
    });
  });

  describe('updateOrderStatus', () => {
    it('should update order status', async () => {
      const mockOrder = { id: 1, userId: 1, status: OrderStatus.PENDING };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockOrderRepository.save.mockResolvedValue({ ...mockOrder, status: OrderStatus.PAID });

      const result = await orderService.updateOrderStatus(1, 1, 'paid');

      expect(result.status).toBe(OrderStatus.PAID);
    });

    it('should throw error for missing status', async () => {
      await expect(orderService.updateOrderStatus(1, 1, undefined as any)).rejects.toThrow(
        new ValidationError('Missing required fields: status')
      );
    });
  });
});
