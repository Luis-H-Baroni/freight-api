import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const { method, url, ip } = req;

  if (err instanceof AppError) {
    logger.warn(`${method} ${url} - ${err.statusCode} - ${err.message}`, {
      ip,
      statusCode: err.statusCode,
    });
    res.status(err.statusCode).json({ error: err.message });
  } else {
    logger.error(`${method} ${url} - Internal server error`, {
      ip,
      error: err.message,
      stack: err.stack,
    });
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const notFoundHandler = (req: Request, res: Response): void => {
  const { method, url, ip } = req;
  logger.warn(`${method} ${url} - 404 - Route not found`, { ip });
  res.status(404).json({ error: 'Route not found' });
};
