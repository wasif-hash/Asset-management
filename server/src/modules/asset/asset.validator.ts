import { z } from 'zod';
import { ASSET_STATUS } from '../../core/config/constants';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const createAssetSchema = z.object({
  name: z.string().min(2),
  category: objectId,
  vendor: objectId,
  serialNumber: z.string().optional(),
  purchaseDate: z.coerce.date().optional(),
  purchaseCost: z.coerce.number().optional(),
  warrantyExpiry: z.coerce.date().optional(),
  status: z.enum(Object.values(ASSET_STATUS) as [string, ...string[]]).optional(),
  location: z.string().optional(),
  team: objectId.optional(),
  notes: z.string().optional(),
});

export const updateAssetSchema = createAssetSchema.partial();
