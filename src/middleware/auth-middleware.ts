import { Request, Response, NextFunction } from 'express';
import { jwtConfig } from '../config/jwt-config';
import { UserRole, JwtPayload } from '../types';
import { UnauthorizedError } from '../utils';

export interface AuthRequest extends Request {
  userId?: number;
  userRole?: UserRole;
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Authentication token required');
    }

    const token = authHeader.substring(7);
    const decoded: JwtPayload = jwtConfig.verifyToken(token);

    if (!decoded.id || !decoded.role) {
      throw new UnauthorizedError('Invalid token payload');
    }

    req.userId = decoded.id;
    req.userRole = decoded.role;

    next();
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'name' in error &&
      (error as any).name === 'JsonWebTokenError'
    ) {
      next(new UnauthorizedError('Invalid or expired token'));
    } else if (error instanceof Error) {
      next(error);
    } else {
      next(new UnauthorizedError('Invalid or expired token'));
    }
  }
};
