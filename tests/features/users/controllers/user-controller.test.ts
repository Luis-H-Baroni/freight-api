import { Request, Response, NextFunction } from 'express';
import { UserController } from '../../../../src/features/users/controllers/user-controller';
import { AuthRequest } from '../../../../src/middleware/auth-middleware';
import { UnauthorizedError } from '../../../../src/utils/errors';

describe('UserController', () => {
  let userController: UserController;
  let mockUserService: any;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockUserService = {
      registerUser: jest.fn(),
      getCurrentUser: jest.fn(),
      updateUser: jest.fn(),
    };

    userController = new UserController(mockUserService);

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

  describe('register', () => {
    it('should register user successfully', async () => {
      const userData = {
        name: 'John Doe',
        phone: '1234567890',
        email: 'john@example.com',
        password: 'password123',
      };

      mockReq.body = userData;
      mockUserService.registerUser.mockResolvedValue({
        id: 1,
        ...userData,
        role: 'user',
      });

      await userController.register(mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: {
          id: 1,
          ...userData,
          role: 'user',
        },
        message: 'User registered successfully',
      });
    });

    it('should pass error to next for missing required fields', async () => {
      mockReq.body = {
        phone: '1234567890',
        email: 'john@example.com',
        password: 'password123',
      };

      mockUserService.registerUser.mockRejectedValue(new Error('Missing required fields: name'));

      await userController.register(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
      expect((mockNext as any).mock.calls[0][0].message).toBe('Missing required fields: name');
    });
  });

  describe('getCurrentUser', () => {
    it('should get current user', async () => {
      const mockAuthReq: Partial<AuthRequest> = {
        userId: 1,
        body: {},
      };

      mockUserService.getCurrentUser.mockResolvedValue({
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        phone: '1234567890',
        role: 'user',
      });

      await userController.getCurrentUser(
        mockAuthReq as AuthRequest,
        mockRes as Response,
        mockNext
      );

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Object),
      });
    });

    it('should pass errors to error middleware', async () => {
      const mockAuthReq: Partial<AuthRequest> = {
        userId: 1,
        body: {},
      };

      const error = new Error('Database error');
      mockUserService.getCurrentUser.mockRejectedValue(error);

      await userController.getCurrentUser(
        mockAuthReq as AuthRequest,
        mockRes as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('updateUser', () => {
    it('should update user successfully', async () => {
      const mockAuthReq: Partial<AuthRequest> = {
        userId: 1,
        body: {
          name: 'Jane Doe',
          phone: '9876543210',
        },
      };

      mockUserService.updateUser.mockResolvedValue({
        id: 1,
        name: 'Jane Doe',
        email: 'john@example.com',
        phone: '9876543210',
        role: 'user',
      });

      await userController.updateUser(mockAuthReq as AuthRequest, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: {
          id: 1,
          name: 'Jane Doe',
          email: 'john@example.com',
          phone: '9876543210',
          role: 'user',
        },
        message: 'User updated successfully',
      });
    });

    it('should return 401 if user not authenticated', async () => {
      const mockAuthReq: Partial<AuthRequest> = {
        body: {
          name: 'Jane Doe',
        },
      };

      await userController.updateUser(mockAuthReq as AuthRequest, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      expect(mockRes.status).not.toHaveBeenCalled();
    });

    it('should pass error to next for no fields to update', async () => {
      const mockAuthReq: Partial<AuthRequest> = {
        userId: 1,
        body: {},
      };

      mockUserService.updateUser.mockRejectedValue(new Error('No fields to update'));

      await userController.updateUser(mockAuthReq as AuthRequest, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'No fields to update',
        })
      );
    });
  });
});
