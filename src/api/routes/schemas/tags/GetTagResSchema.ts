import { z } from 'zod';

export const GetTagResSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable()
});
