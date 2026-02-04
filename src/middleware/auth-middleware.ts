import { Request, Response, NextFunction } from 'express';
import { jwtConfig } from '../config/jwt-config';
import { UserRole } from '../types/enums';

export interface AuthRequest extends Request {
  userId?: number;
  userRole?: UserRole;
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication token required' });
      return;
    }

    const token = authHeader.substring(7);
    const decoded: any = jwtConfig.verifyToken(token);

    req.userId = decoded.id;
    req.userRole = decoded.role;

    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};
