import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const assignAssetSchema = z.object({
  asset: objectId,
  employee: objectId,
  notes: z.string().optional(),
});

export const reassignAssetSchema = z.object({
  newEmployee: objectId,
  notes: z.string().optional(),
});
