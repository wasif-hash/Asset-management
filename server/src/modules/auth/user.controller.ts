import { Request, Response } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { sendSuccess } from '../../core/utils/apiResponse';
import { AppError } from '../../core/utils/apiError';
import { User } from './User.model';
import { paginate } from '../../core/services/pagination.service';

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, sort, search } = req.query as Record<string, string>;
  const { items, meta } = await paginate(User, {
    page,
    limit,
    sort,
    search,
    searchFields: ['name', 'email'],
  });
  sendSuccess(res, items, 'Users retrieved', 200, meta);
});

export const getUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findOne({ _id: req.params.id, isDeleted: false });
  if (!user) throw new AppError('User not found', 404);
  sendSuccess(res, user, 'User retrieved');
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { ...req.body, updatedBy: req.user!.id },
    { new: true, runValidators: true }
  );
  if (!user) throw new AppError('User not found', 404);
  sendSuccess(res, user, 'User updated');
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, updatedBy: req.user!.id },
    { new: true }
  );
  if (!user) throw new AppError('User not found', 404);
  sendSuccess(res, null, 'User deleted');
});
