import { Response, NextFunction } from 'express';
import { authenticate, AuthRequest } from '../../src/middleware/auth-middleware';
import { jwtConfig } from '../../src/config/jwt-config';
import { UserRole } from '../../src/types/enums';
import { UnauthorizedError } from '../../src/utils/errors';

describe('Authentication Middleware', () => {
  let mockReq: Partial<AuthRequest>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      headers: {},
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  it('should authenticate valid token', () => {
    const token = jwtConfig.signToken({ id: 1, role: UserRole.USER });
    mockReq.headers!.authorization = `Bearer ${token}`;

    authenticate(mockReq as AuthRequest, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
    expect(mockReq.userId).toBe(1);
    expect(mockReq.userRole).toBe('user');
  });

  it('should reject missing token', () => {
    authenticate(mockReq as AuthRequest, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it('should reject invalid token', () => {
    mockReq.headers!.authorization = 'Bearer invalid_token';

    authenticate(mockReq as AuthRequest, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith(expect.any(UnauthorizedError));
    expect(mockRes.status).not.toHaveBeenCalled();
  });
});
