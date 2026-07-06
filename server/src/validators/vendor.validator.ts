import { z } from 'zod';

export const createVendorSchema = z.object({
  name: z.string().min(2),
  contactPerson: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const updateVendorSchema = createVendorSchema.partial();
