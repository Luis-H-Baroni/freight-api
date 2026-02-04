import { DeliveryService } from '../../../../src/features/delivery/services/delivery-service';
import { AppDataSource } from '../../../../src/config/database';
import { OrderStatus } from '../../../../src/types/enums';

jest.mock('../../../../src/config/database', () => ({
  AppDataSource: {
    getRepository: jest.fn(),
  },
}));

describe('DeliveryService', () => {
  let deliveryService: DeliveryService;
  let mockOrderRepository: any;

  beforeEach(() => {
    mockOrderRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
    };

    (AppDataSource.getRepository as jest.Mock).mockReturnValue(mockOrderRepository);

    deliveryService = new DeliveryService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getDeliveryOrders', () => {
    it('should get delivery orders', async () => {
      const mockOrders = [
        {
          id: 1,
          userId: 1,
          originZipCode: '01310100',
          destinationZipCode: '20040002',
          status: OrderStatus.PAID,
          createdAt: new Date(),
          user: {
            id: 1,
            name: 'João Silva',
            phone: '11999999999',
          },
        },
      ];

      mockOrderRepository.find.mockResolvedValue(mockOrders);

      const result = await deliveryService.getDeliveryOrders();

      expect(result).toHaveLength(1);
      expect(result[0].senderName).toBe('João Silva');
      expect(result[0].senderPhone).toBe('11999999999');
    });
  });

  describe('getDeliveryOrderById', () => {
    it('should get delivery order by id', async () => {
      const mockOrder = {
        id: 1,
        userId: 1,
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        status: OrderStatus.PAID,
        createdAt: new Date(),
        user: {
          id: 1,
          name: 'João Silva',
          phone: '11999999999',
        },
      };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);

      const result = await deliveryService.getDeliveryOrderById(1);

      expect(result.id).toBe(1);
      expect(result.senderName).toBe('João Silva');
      expect(result.senderPhone).toBe('11999999999');
    });

    it('should throw error if order not found', async () => {
      mockOrderRepository.findOne.mockResolvedValue(null);

      await expect(deliveryService.getDeliveryOrderById(1)).rejects.toThrow();
    });

    it('should throw error for invalid order id', async () => {
      await expect(deliveryService.getDeliveryOrderById('invalid')).rejects.toThrow(
        'Invalid order ID'
      );
    });

    it('should accept string number as order id', async () => {
      const mockOrder = {
        id: 1,
        userId: 1,
        originZipCode: '01310100',
        destinationZipCode: '20040002',
        status: OrderStatus.PAID,
        createdAt: new Date(),
        user: {
          id: 1,
          name: 'João Silva',
          phone: '11999999999',
        },
      };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);

      const result = await deliveryService.getDeliveryOrderById('1');

      expect(result.id).toBe(1);
    });
  });

  describe('updateOrderStatus', () => {
    it('should update order status', async () => {
      const mockOrder = { id: 1, userId: 1, status: OrderStatus.PAID };
      const updatedOrder = { ...mockOrder, status: OrderStatus.SHIPPED };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockOrderRepository.save.mockResolvedValue(updatedOrder);

      const result = await deliveryService.updateOrderStatus(1, 'shipped');

      expect(result.status).toBe(OrderStatus.SHIPPED);
    });

    it('should throw error if order not found', async () => {
      mockOrderRepository.findOne.mockResolvedValue(null);

      await expect(deliveryService.updateOrderStatus(1, 'shipped')).rejects.toThrow();
    });

    it('should throw error for invalid order id', async () => {
      await expect(deliveryService.updateOrderStatus('invalid', 'shipped')).rejects.toThrow(
        'Invalid order ID'
      );
    });

    it('should throw error for missing status', async () => {
      await expect(deliveryService.updateOrderStatus(1, '')).rejects.toThrow(
        'Missing required fields: status'
      );
    });

    it('should accept string number as order id', async () => {
      const mockOrder = { id: 1, userId: 1, status: OrderStatus.PAID };
      const updatedOrder = { ...mockOrder, status: OrderStatus.SHIPPED };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockOrderRepository.save.mockResolvedValue(updatedOrder);

      const result = await deliveryService.updateOrderStatus('1', 'shipped');

      expect(result.status).toBe(OrderStatus.SHIPPED);
    });
  });
});
