import type { Response, Request, NextFunction } from 'express';
import logger from '../utils/logger.js';

export class ApiError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ApiError';
  }
}

export const errorMiddleware = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const status = error instanceof ApiError ? error.statusCode : 500;
  const message = error.message || 'Internal Server Error';

  res.status(status).json({
    error: {
      message,
      statusCode: status,
    },
  });
};
