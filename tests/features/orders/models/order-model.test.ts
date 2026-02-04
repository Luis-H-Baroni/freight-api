import { OrderModel } from '../../../../src/features/orders/models/order-model';
import { FreightType } from '../../../../src/types/enums';
import { OrderStatus } from '../../../../src/types/enums';

describe('OrderModel', () => {
  it('should create OrderModel instance with required properties', () => {
    const order = new OrderModel();
    order.userId = 1;
    order.originZipCode = '01310100';
    order.destinationZipCode = '20040002';
    order.weight = 2.5;
    order.freightType = FreightType.Normal;
    order.distance = 360;
    order.price = 905;
    order.status = OrderStatus.PENDING;

    expect(order.userId).toBe(1);
    expect(order.originZipCode).toBe('01310100');
    expect(order.destinationZipCode).toBe('20040002');
    expect(order.weight).toBe(2.5);
    expect(order.freightType).toBe(FreightType.Normal);
    expect(order.distance).toBe(360);
    expect(order.price).toBe(905);
    expect(order.status).toBe(OrderStatus.PENDING);
  });

  it('should have correct column mappings', () => {
    const order = new OrderModel();
    order.id = 1;
    order.userId = 1;
    order.originZipCode = '01310100';
    order.destinationZipCode = '20040002';
    order.weight = 2.5;
    order.freightType = FreightType.Sedex;
    order.distance = 500;
    order.price = 1010;
    order.status = OrderStatus.PAID;
    order.createdAt = new Date();
    order.updatedAt = new Date();

    expect(order.id).toBe(1);
    expect(order.userId).toBe(1);
    expect(order.originZipCode).toBe('01310100');
    expect(order.destinationZipCode).toBe('20040002');
    expect(order.weight).toBe(2.5);
    expect(order.freightType).toBe(FreightType.Sedex);
    expect(order.distance).toBe(500);
    expect(order.price).toBe(1010);
    expect(order.status).toBe(OrderStatus.PAID);
    expect(order.createdAt).toBeInstanceOf(Date);
    expect(order.updatedAt).toBeInstanceOf(Date);
  });
});
