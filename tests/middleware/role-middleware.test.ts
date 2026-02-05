import { Response, NextFunction } from 'express';
import { authorize } from '../../src/middleware/role-middleware';
import { AuthRequest } from '../../src/middleware/auth-middleware';
import { UserRole } from '../../src/types/enums';
import { ForbiddenError } from '../../src/utils/errors';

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

    expect(() => {
      middleware(mockReq as AuthRequest, mockRes as Response, mockNext);
    }).toThrow(ForbiddenError);
  });

  it('should reject user without role', () => {
    mockReq.userRole = undefined;
    const middleware = authorize(UserRole.USER);

    expect(() => {
      middleware(mockReq as AuthRequest, mockRes as Response, mockNext);
    }).toThrow(ForbiddenError);
  });
});
