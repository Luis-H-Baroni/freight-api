import { Request, Response, NextFunction } from 'express';
import { Logger } from '../utils/logger';
import { AppError } from '../utils/errors';
import { ErrorResponse } from '../utils/response-wrapper';

export { AppError } from '../utils/errors';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const { method, url, ip, id } = req;

  if (err instanceof AppError) {
    const errorResponse: ErrorResponse = {
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    };

    Logger.warn(`${method} ${url}`, {
      requestId: id,
      statusCode: err.statusCode,
      errorCode: err.code,
      ip,
    });

    res.status(err.statusCode).json(errorResponse);
  } else {
    const errorResponse: ErrorResponse = {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error',
      },
    };

    Logger.error(`${method} ${url} - Internal server error`, {
      requestId: id,
      error: err.message,
      stack: err.stack,
      ip,
    });

    res.status(500).json(errorResponse);
  }
};

export const notFoundHandler = (req: Request, res: Response): void => {
  const { method, url, ip, id } = req;

  const errorResponse: ErrorResponse = {
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  };

  Logger.warn(`${method} ${url} - 404`, {
    requestId: id,
    ip,
  });

  res.status(404).json(errorResponse);
};
