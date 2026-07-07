import { z } from 'zod';
import { MAINTENANCE_STATUS } from '../../core/config/constants';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const createMaintenanceSchema = z.object({
  asset: objectId,
  vendor: objectId,
  scheduledDate: z.coerce.date(),
  remarks: z.string().optional(),
});

export const updateMaintenanceSchema = z.object({
  status: z.enum(Object.values(MAINTENANCE_STATUS) as [string, ...string[]]).optional(),
  cost: z.coerce.number().optional(),
  completionDate: z.coerce.date().optional(),
  remarks: z.string().optional(),
});
