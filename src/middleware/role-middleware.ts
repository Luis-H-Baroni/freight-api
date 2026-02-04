import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth-middleware';
import { ForbiddenError } from '../utils/errors';

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      throw new ForbiddenError('Insufficient permissions');
    }
    next();
  };
};
