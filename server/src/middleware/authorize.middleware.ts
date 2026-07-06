import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/apiError';
import { Role } from '../config/constants';

export function authorize(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError('Forbidden: insufficient permissions', 403);
    }
    next();
  };
}
