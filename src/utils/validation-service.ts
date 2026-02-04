export class ValidationService {
  validateRequiredFields(data: Record<string, any>, requiredFields: string[]): void {
    const missingFields = requiredFields.filter((field) => !data[field]);

    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }
  }

  validateNotEmpty(data: Record<string, any>): void {
    if (Object.keys(data).length === 0) {
      throw new Error('No fields to update');
    }
  }

  validateOrderId(id: string): number {
    const orderId = parseInt(id);

    if (isNaN(orderId)) {
      throw new Error('Invalid order ID');
    }

    return orderId;
  }

  validateAuthType(type: string): void {
    if (!['user', 'employee'].includes(type)) {
      throw new Error('Invalid type. Must be "user" or "employee"');
    }
  }
}
