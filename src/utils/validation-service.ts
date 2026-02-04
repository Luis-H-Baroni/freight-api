import { ValidationError } from './errors';

export class ValidationService {
  validateRequiredFields(data: Record<string, unknown>, requiredFields: string[]): void {
    const missingFields = requiredFields.filter((field) => !data[field]);

    if (missingFields.length > 0) {
      throw new ValidationError(`Missing required fields: ${missingFields.join(', ')}`, {
        missingFields,
      });
    }
  }

  validateNotEmpty(data: Record<string, unknown>): void {
    if (Object.keys(data).length === 0) {
      throw new ValidationError('No fields to update');
    }
  }

  validateOrderId(id: string): number {
    const orderId = parseInt(id, 10);

    if (isNaN(orderId)) {
      throw new ValidationError('Invalid order ID', { id });
    }

    return orderId;
  }

  validateAuthType(type: string): void {
    if (!['user', 'employee'].includes(type)) {
      throw new ValidationError('Invalid type. Must be "user" or "employee"', {
        type,
        validTypes: ['user', 'employee'],
      });
    }
  }

  validateOrderIdValue(id: number | string): number {
    const orderId = typeof id === 'string' ? parseInt(id, 10) : id;

    if (isNaN(orderId)) {
      throw new ValidationError('Invalid order ID', { id });
    }

    return orderId;
  }

  validateOrderStatus(status: string): void {
    const validStatuses = ['pending', 'confirmed', 'paid', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      throw new ValidationError('Invalid order status', {
        status,
        validStatuses,
      });
    }
  }
}
