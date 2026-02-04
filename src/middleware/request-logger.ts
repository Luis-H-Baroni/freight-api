import { Request, Response, NextFunction } from 'express';
import { Logger } from '../utils/logger';

export const requestLogger = (req: Request, _res: Response, next: NextFunction): void => {
  const { method, url, ip } = req;
  const userAgent = req.get('user-agent') || 'unknown';

  Logger.http(`${method} ${url}`, {
    ip,
    userAgent,
  });

  const start = Date.now();

  _res.on('finish', () => {
    const duration = Date.now() - start;
    const { statusCode } = _res;

    Logger.http(`${method} ${url}`, {
      statusCode,
      duration: `${duration}ms`,
      ip,
    });
  });

  next();
};

export const requestId = (req: Request, _res: Response, next: NextFunction): void => {
  req.id = req.get('x-request-id') || Math.random().toString(36).substring(7);
  next();
};

declare module 'express' {
  interface Request {
    id?: string;
  }
}
