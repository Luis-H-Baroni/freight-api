import {
  PaymentService,
  ProcessPaymentData,
} from '../../../../src/features/payments/services/payment-service';
import { AppDataSource } from '../../../../src/config/database';
import { PaymentMethod } from '../../../../src/types/enums';
import { OrderStatus } from '../../../../src/types/enums';
import { ValidationError, NotFoundError } from '../../../../src/utils/errors';

jest.mock('../../../../src/config/database', () => ({
  AppDataSource: {
    getRepository: jest.fn(),
  },
}));

describe('PaymentService', () => {
  let paymentService: PaymentService;
  let mockOrderRepository: any;

  beforeEach(() => {
    mockOrderRepository = {
      findOne: jest.fn(),
      save: jest.fn(),
    };

    (AppDataSource.getRepository as jest.Mock).mockReturnValue(mockOrderRepository);

    paymentService = new PaymentService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('processPayment', () => {
    it('should process payment successfully', async () => {
      const paymentData: ProcessPaymentData = {
        orderId: 1,
        paymentMethod: PaymentMethod.CREDIT_CARD,
      };

      const mockOrder = {
        id: 1,
        userId: 1,
        status: OrderStatus.CONFIRMED,
        paymentMethod: null,
      };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockOrderRepository.save.mockResolvedValue({
        ...mockOrder,
        status: OrderStatus.PAID,
        paymentMethod: PaymentMethod.CREDIT_CARD,
      });

      const result = await paymentService.processPayment(1, paymentData);

      expect(result.status).toBe(OrderStatus.PAID);
      expect(result.paymentMethod).toBe(PaymentMethod.CREDIT_CARD);
    });

    it('should throw error if order not found', async () => {
      const paymentData: ProcessPaymentData = {
        orderId: 1,
        paymentMethod: PaymentMethod.CREDIT_CARD,
      };

      mockOrderRepository.findOne.mockResolvedValue(null);

      await expect(paymentService.processPayment(1, paymentData)).rejects.toThrow(
        new NotFoundError('Order not found')
      );
    });

    it('should throw error if order cannot be paid', async () => {
      const paymentData: ProcessPaymentData = {
        orderId: 1,
        paymentMethod: PaymentMethod.CREDIT_CARD,
      };

      const mockOrder = {
        id: 1,
        userId: 1,
        status: OrderStatus.DELIVERED,
      };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);

      await expect(paymentService.processPayment(1, paymentData)).rejects.toThrow(
        new ValidationError('Order cannot be paid')
      );
    });

    it('should throw error if orderId is missing', async () => {
      const paymentData: ProcessPaymentData = {
        paymentMethod: PaymentMethod.CREDIT_CARD,
      } as any;

      await expect(paymentService.processPayment(1, paymentData)).rejects.toThrow(
        'Missing required fields: orderId'
      );
    });

    it('should throw error if paymentMethod is missing', async () => {
      const paymentData: ProcessPaymentData = {
        orderId: 1,
      } as any;

      await expect(paymentService.processPayment(1, paymentData)).rejects.toThrow(
        'Missing required fields: paymentMethod'
      );
    });

    it('should throw error if orderId is invalid (not a number)', async () => {
      const paymentData: ProcessPaymentData = {
        orderId: 'invalid',
        paymentMethod: PaymentMethod.CREDIT_CARD,
      };

      await expect(paymentService.processPayment(1, paymentData)).rejects.toThrow(
        new ValidationError('Invalid order ID')
      );
    });

    it('should parse orderId from string to number', async () => {
      const paymentData: ProcessPaymentData = {
        orderId: '123',
        paymentMethod: PaymentMethod.CREDIT_CARD,
      };

      const mockOrder = {
        id: 123,
        userId: 1,
        status: OrderStatus.CONFIRMED,
        paymentMethod: null,
      };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockOrderRepository.save.mockResolvedValue({
        ...mockOrder,
        status: OrderStatus.PAID,
        paymentMethod: PaymentMethod.CREDIT_CARD,
      });

      const result = await paymentService.processPayment(1, paymentData);

      expect(result.status).toBe(OrderStatus.PAID);
      expect(mockOrderRepository.findOne).toHaveBeenCalledWith({
        where: { id: 123, userId: 1 },
      });
    });
  });
});
