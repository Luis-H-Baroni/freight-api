import { ValidationService } from '../../src/utils/validation-service';

describe('ValidationService', () => {
  let validationService: ValidationService;

  beforeEach(() => {
    validationService = new ValidationService();
  });

  describe('validateRequiredFields', () => {
    it('should throw error when required fields are missing', () => {
      const data = { name: 'John', email: 'john@example.com' };
      const requiredFields: string[] = ['name', 'email', 'password'];

      expect(() => {
        validationService.validateRequiredFields(data, requiredFields);
      }).toThrow('Missing required fields: password');
    });

    it('should not throw when all required fields are present', () => {
      const data = { name: 'John', email: 'john@example.com', password: '123' };
      const requiredFields: string[] = ['name', 'email', 'password'];

      expect(() => {
        validationService.validateRequiredFields(data, requiredFields);
      }).not.toThrow();
    });

    it('should list all missing fields in error message', () => {
      const data = { name: 'John' };
      const requiredFields: string[] = ['name', 'email', 'password', 'phone'];

      expect(() => {
        validationService.validateRequiredFields(data, requiredFields);
      }).toThrow('Missing required fields: email, password, phone');
    });
  });

  describe('validateNotEmpty', () => {
    it('should throw error when object is empty', () => {
      const data = {};

      expect(() => {
        validationService.validateNotEmpty(data);
      }).toThrow('No fields to update');
    });

    it('should not throw when object has properties', () => {
      const data = { name: 'John' };

      expect(() => {
        validationService.validateNotEmpty(data);
      }).not.toThrow();
    });
  });

  describe('validateOrderId', () => {
    it('should throw error for invalid order ID', () => {
      expect(() => {
        validationService.validateOrderId('invalid');
      }).toThrow('Invalid order ID');
    });

    it('should return parsed order ID', () => {
      const result = validationService.validateOrderId('123');
      expect(result).toBe(123);
    });
  });

  describe('validateAuthType', () => {
    it('should throw error for invalid type', () => {
      expect(() => {
        validationService.validateAuthType('invalid');
      }).toThrow('Invalid type. Must be "user" or "employee"');
    });

    it('should not throw for valid types', () => {
      expect(() => {
        validationService.validateAuthType('user');
      }).not.toThrow();

      expect(() => {
        validationService.validateAuthType('employee');
      }).not.toThrow();
    });
  });
});
