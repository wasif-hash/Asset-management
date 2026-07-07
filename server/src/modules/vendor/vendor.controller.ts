import { Request, Response } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { sendSuccess } from '../../core/utils/apiResponse';
import { AppError } from '../../core/utils/apiError';
import { Vendor } from './Vendor.model';
import { paginate } from '../../core/services/pagination.service';

export const listVendors = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, sort, search } = req.query as Record<string, string>;
  const { items, meta } = await paginate(Vendor, {
    page,
    limit,
    sort,
    search,
    searchFields: ['name', 'contactPerson', 'email'],
  });
  sendSuccess(res, items, 'Vendors retrieved', 200, meta);
});

export const getVendor = asyncHandler(async (req: Request, res: Response) => {
  const vendor = await Vendor.findOne({ _id: req.params.id, isDeleted: false });
  if (!vendor) throw new AppError('Vendor not found', 404);
  sendSuccess(res, vendor, 'Vendor retrieved');
});

export const createVendor = asyncHandler(async (req: Request, res: Response) => {
  const vendor = await Vendor.create({ ...req.body, createdBy: req.user!.id });
  sendSuccess(res, vendor, 'Vendor created', 201);
});

export const updateVendor = asyncHandler(async (req: Request, res: Response) => {
  const vendor = await Vendor.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { ...req.body, updatedBy: req.user!.id },
    { new: true, runValidators: true }
  );
  if (!vendor) throw new AppError('Vendor not found', 404);
  sendSuccess(res, vendor, 'Vendor updated');
});

export const deleteVendor = asyncHandler(async (req: Request, res: Response) => {
  const vendor = await Vendor.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, updatedBy: req.user!.id },
    { new: true }
  );
  if (!vendor) throw new AppError('Vendor not found', 404);
  sendSuccess(res, null, 'Vendor deleted');
});
