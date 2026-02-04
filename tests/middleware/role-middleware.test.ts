import { Response, NextFunction } from 'express';
import { authorize } from '../../src/middleware/role-middleware';
import { AuthRequest } from '../../src/middleware/auth-middleware';
import { UserRole } from '../../src/types/enums';

describe('Role Authorization Middleware', () => {
  let mockReq: Partial<AuthRequest>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      userRole: UserRole.USER,
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  it('should authorize user with correct role', () => {
    const middleware = authorize(UserRole.USER, UserRole.MANAGER);
    middleware(mockReq as AuthRequest, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
  });

  it('should reject user with incorrect role', () => {
    const middleware = authorize(UserRole.MANAGER, UserRole.DELIVERY);
    middleware(mockReq as AuthRequest, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(403);
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should reject user without role', () => {
    mockReq.userRole = undefined;
    const middleware = authorize(UserRole.USER);
    middleware(mockReq as AuthRequest, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(403);
    expect(mockNext).not.toHaveBeenCalled();
  });
});
