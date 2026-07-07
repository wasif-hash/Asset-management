import { Request, Response } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { sendSuccess } from '../../core/utils/apiResponse';
import { AppError } from '../../core/utils/apiError';
import { AssetCategory } from './AssetCategory.model';
import { paginate } from '../../core/services/pagination.service';

export const listCategories = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, sort, search } = req.query as Record<string, string>;
  const { items, meta } = await paginate(AssetCategory, {
    page,
    limit,
    sort,
    search,
    searchFields: ['name', 'description'],
  });
  sendSuccess(res, items, 'Asset categories retrieved', 200, meta);
});

export const getCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await AssetCategory.findOne({ _id: req.params.id, isDeleted: false });
  if (!category) throw new AppError('Asset category not found', 404);
  sendSuccess(res, category, 'Asset category retrieved');
});

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await AssetCategory.create({ ...req.body, createdBy: req.user!.id });
  sendSuccess(res, category, 'Asset category created', 201);
});

export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await AssetCategory.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { ...req.body, updatedBy: req.user!.id },
    { new: true, runValidators: true }
  );
  if (!category) throw new AppError('Asset category not found', 404);
  sendSuccess(res, category, 'Asset category updated');
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await AssetCategory.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, updatedBy: req.user!.id },
    { new: true }
  );
  if (!category) throw new AppError('Asset category not found', 404);
  sendSuccess(res, null, 'Asset category deleted');
});
