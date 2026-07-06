import { z } from 'zod';

export const createTeamSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
});

export const updateTeamSchema = createTeamSchema.partial().extend({
  isActive: z.boolean().optional(),
});
