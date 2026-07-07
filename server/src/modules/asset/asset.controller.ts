import { Request, Response } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler';
import { sendSuccess } from '../../core/utils/apiResponse';
import { AppError } from '../../core/utils/apiError';
import { Asset } from './Asset.model';
import { paginate } from '../../core/services/pagination.service';
import { generateAssetId } from './asset.service';
import { assertValidTransition } from './assetLifecycle.service';
import { getActiveAssignment } from '../assetAssignment/assetAssignment.service';
import { ASSET_STATUS } from '../../core/config/constants';

export const listAssets = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, sort, search, status, category, vendor } = req.query as Record<string, string>;

  const extraFilter: Record<string, unknown> = {};
  if (status) extraFilter.status = status;
  if (category) extraFilter.category = category;
  if (vendor) extraFilter.vendor = vendor;

  const { items, meta } = await paginate(Asset, {
    page,
    limit,
    sort,
    search,
    searchFields: ['name', 'assetId', 'serialNumber'],
    extraFilter,
  });

  const populated = await Asset.populate(items, [
    { path: 'category', select: 'name' },
    { path: 'vendor', select: 'name' },
    { path: 'team', select: 'name' },
  ]);

  sendSuccess(res, populated, 'Assets retrieved', 200, meta);
});

export const getAsset = asyncHandler(async (req: Request, res: Response) => {
  const asset = await Asset.findOne({ _id: req.params.id, isDeleted: false })
    .populate('category', 'name')
    .populate('vendor', 'name')
    .populate('team', 'name');
  if (!asset) throw new AppError('Asset not found', 404);
  sendSuccess(res, asset, 'Asset retrieved');
});

export const createAsset = asyncHandler(async (req: Request, res: Response) => {
  const assetId = await generateAssetId();
  const asset = await Asset.create({ ...req.body, assetId, createdBy: req.user!.id });
  sendSuccess(res, asset, 'Asset created', 201);
});

export const updateAsset = asyncHandler(async (req: Request, res: Response) => {
  const existing = await Asset.findOne({ _id: req.params.id, isDeleted: false });
  if (!existing) throw new AppError('Asset not found', 404);

  if (req.body.status && req.body.status !== existing.status) {
    assertValidTransition(existing.status, req.body.status);

    if (req.body.status === ASSET_STATUS.RETIRED) {
      const activeAssignment = await getActiveAssignment(existing.id);
      if (activeAssignment) {
        throw new AppError('Cannot retire an asset with an active assignment — return it first', 409);
      }
    }
  }

  const asset = await Asset.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { ...req.body, updatedBy: req.user!.id },
    { new: true, runValidators: true }
  );
  if (!asset) throw new AppError('Asset not found', 404);
  sendSuccess(res, asset, 'Asset updated');
});

export const deleteAsset = asyncHandler(async (req: Request, res: Response) => {
  const asset = await Asset.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, updatedBy: req.user!.id },
    { new: true }
  );
  if (!asset) throw new AppError('Asset not found', 404);
  sendSuccess(res, null, 'Asset deleted');
});

export const uploadAttachment = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new AppError('No file uploaded', 400);

  const asset = await Asset.findOne({ _id: req.params.id, isDeleted: false });
  if (!asset) throw new AppError('Asset not found', 404);

  asset.attachments.push({
    fileName: req.file.originalname,
    filePath: req.file.path,
    uploadedAt: new Date(),
  });
  asset.set('updatedBy', req.user!.id);
  await asset.save();

  sendSuccess(res, asset, 'Attachment uploaded', 201);
});
