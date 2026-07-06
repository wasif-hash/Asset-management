import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const createRequestSchema = z.object({
  asset: objectId,
  requestedFor: objectId,
  reason: z.string().min(3),
});

export const updateRequestSchema = z.object({
  reason: z.string().min(3).optional(),
});

export const rejectRequestSchema = z.object({
  rejectionReason: z.string().min(3),
});
