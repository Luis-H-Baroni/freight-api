import { Request, Response, NextFunction } from 'express';
import {
  AuthController,
  LoginRequest,
} from '../../../../src/features/auth/controllers/auth-controller';

describe('AuthController', () => {
  let authController: AuthController;
  let mockAuthService: any;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockAuthService = {
      login: jest.fn(),
    };

    authController = new AuthController(mockAuthService);

    mockReq = {
      body: {},
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      const loginRequest: LoginRequest = {
        identifier: 'john@example.com',
        password: 'password123',
        type: 'user',
      };

      mockReq.body = loginRequest;
      mockAuthService.login.mockResolvedValue({
        token: 'jwt_token',
        user: { id: 1, name: 'John Doe', role: 'user' },
      });

      await authController.login(mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: {
          token: 'jwt_token',
          user: { id: 1, name: 'John Doe', role: 'user' },
        },
        message: 'Login successful',
      });
    });

    it('should login employee successfully', async () => {
      const loginRequest: LoginRequest = {
        identifier: 'REG001',
        password: 'password123',
        type: 'employee',
      };

      mockReq.body = loginRequest;
      mockAuthService.login.mockResolvedValue({
        token: 'jwt_token',
        user: { id: 1, name: 'Jane Smith', role: 'manager' },
      });

      await authController.login(mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: {
          token: 'jwt_token',
          user: { id: 1, name: 'Jane Smith', role: 'manager' },
        },
        message: 'Login successful',
      });
    });

    it('should pass error for missing identifier', async () => {
      mockReq.body = {
        password: 'password123',
        type: 'user',
      };
      mockAuthService.login.mockRejectedValue(new Error('Missing required fields: identifier'));

      await authController.login(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect((mockNext as any).mock.calls[0][0]).toBeInstanceOf(Error);
      expect((mockNext as any).mock.calls[0][0].message).toBe(
        'Missing required fields: identifier'
      );
    });

    it('should pass error for missing password', async () => {
      mockReq.body = {
        identifier: 'john@example.com',
        type: 'user',
      };
      mockAuthService.login.mockRejectedValue(new Error('Missing required fields: password'));

      await authController.login(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect((mockNext as any).mock.calls[0][0]).toBeInstanceOf(Error);
      expect((mockNext as any).mock.calls[0][0].message).toBe('Missing required fields: password');
    });

    it('should pass error for missing type', async () => {
      mockReq.body = {
        identifier: 'john@example.com',
        password: 'password123',
      };
      mockAuthService.login.mockRejectedValue(new Error('Missing required fields: type'));

      await authController.login(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect((mockNext as any).mock.calls[0][0]).toBeInstanceOf(Error);
      expect((mockNext as any).mock.calls[0][0].message).toBe('Missing required fields: type');
    });

    it('should pass error for invalid type', async () => {
      mockReq.body = {
        identifier: 'john@example.com',
        password: 'password123',
        type: 'invalid',
      };
      mockAuthService.login.mockRejectedValue(
        new Error('Invalid type. Must be "user" or "employee"')
      );

      await authController.login(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect((mockNext as any).mock.calls[0][0]).toBeInstanceOf(Error);
      expect((mockNext as any).mock.calls[0][0].message).toBe(
        'Invalid type. Must be "user" or "employee"'
      );
    });

    it('should pass errors to error middleware', async () => {
      mockReq.body = {
        identifier: 'john@example.com',
        password: 'password123',
        type: 'user',
      };

      const error = new Error('Database error');
      mockAuthService.login.mockRejectedValue(error);

      await authController.login(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });
});
