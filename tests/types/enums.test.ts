import {
  FreightType,
  UserRole,
  PaymentMethod,
  TimeClockType,
  OrderStatus,
} from '../../src/types/enums';

describe('Enums', () => {
  describe('FreightType', () => {
    it('should have correct freight types', () => {
      expect(FreightType.Normal).toBe('Normal');
      expect(FreightType.Sedex).toBe('Sedex');
      expect(FreightType.Sedex10).toBe('Sedex10');
    });
  });

  describe('UserRole', () => {
    it('should have correct user roles', () => {
      expect(UserRole.USER).toBe('user');
      expect(UserRole.MANAGER).toBe('manager');
      expect(UserRole.DELIVERY).toBe('delivery');
    });
  });

  describe('PaymentMethod', () => {
    it('should have correct payment methods', () => {
      expect(PaymentMethod.CREDIT_CARD).toBe('credit_card');
      expect(PaymentMethod.DEBIT_CARD).toBe('debit_card');
      expect(PaymentMethod.PIX).toBe('pix');
    });
  });

  describe('TimeClockType', () => {
    it('should have correct time clock types', () => {
      expect(TimeClockType.ENTRY).toBe('entry');
      expect(TimeClockType.EXIT).toBe('exit');
    });
  });

  describe('OrderStatus', () => {
    it('should have correct order statuses', () => {
      expect(OrderStatus.PENDING).toBe('pending');
      expect(OrderStatus.CONFIRMED).toBe('confirmed');
      expect(OrderStatus.PAID).toBe('paid');
      expect(OrderStatus.SHIPPED).toBe('shipped');
      expect(OrderStatus.DELIVERED).toBe('delivered');
      expect(OrderStatus.CANCELLED).toBe('cancelled');
    });
  });
});
