import { User, Employee, Order, TimeClock } from '../../src/types/entities';

describe('Entity Interfaces', () => {
  it('should define User interface correctly', () => {
    const user: User = {
      id: 1,
      name: 'John Doe',
      phone: '1234567890',
      email: 'john@example.com',
      password: 'hashed_password',
      role: 'user',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    expect(user.id).toBe(1);
    expect(user.name).toBe('John Doe');
  });

  it('should define Employee interface correctly', () => {
    const employee: Employee = {
      id: 1,
      position: 'manager',
      name: 'Jane Smith',
      registrationNumber: 'REG001',
      password: 'hashed_password',
      role: 'manager',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    expect(employee.id).toBe(1);
    expect(employee.position).toBe('manager');
  });

  it('should define Order interface correctly', () => {
    const order: Order = {
      id: 1,
      userId: 1,
      originZipCode: '12345678',
      destinationZipCode: '87654321',
      weight: 2.5,
      freightType: 'Normal',
      distance: 500,
      price: 1005,
      paymentMethod: 'credit_card',
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    expect(order.id).toBe(1);
    expect(order.userId).toBe(1);
  });

  it('should define TimeClock interface correctly', () => {
    const timeClock: TimeClock = {
      id: 1,
      employeeId: 1,
      type: 'entry',
      timestamp: new Date(),
    };
    expect(timeClock.id).toBe(1);
    expect(timeClock.type).toBe('entry');
  });
});
