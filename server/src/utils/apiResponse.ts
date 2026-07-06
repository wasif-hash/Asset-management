import { Response } from 'express';

interface Meta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'Success',
  statusCode = 200,
  meta?: Meta
) {
  return res.status(statusCode).json({ success: true, data, message, meta: meta ?? null });
}

export function sendError(res: Response, message: string, statusCode = 500) {
  return res.status(statusCode).json({ success: false, data: null, message, meta: null });
}
