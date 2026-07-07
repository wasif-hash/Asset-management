import { Request, Response, NextFunction } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/apiError';
import { verifyToken } from '../utils/jwt';
import { User } from '../../modules/auth/User.model';

export const protect = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    throw new AppError('Not authenticated', 401);
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);

  const user = await User.findOne({ _id: payload.id, isDeleted: false });
  if (!user || !user.isActive) {
    throw new AppError('Not authenticated', 401);
  }

  req.user = { id: user.id, role: user.role };
  next();
});
