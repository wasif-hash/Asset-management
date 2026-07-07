import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/apiError';
import { sendError } from '../utils/apiResponse';
import { logger } from '../utils/logger';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode);
  }

  if (err && typeof err === 'object' && 'name' in err) {
    const name = (err as { name: string }).name;
    if (name === 'JsonWebTokenError' || name === 'TokenExpiredError') {
      return sendError(res, 'Not authenticated', 401);
    }
    if (name === 'ValidationError') {
      return sendError(res, (err as Error).message, 400);
    }
    if (name === 'MongoServerError' && (err as { code?: number }).code === 11000) {
      return sendError(res, 'Duplicate value violates a unique constraint', 409);
    }
  }

  logger.error(err);
  return sendError(res, 'Internal server error', 500);
}
