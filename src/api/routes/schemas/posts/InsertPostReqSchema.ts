import { z } from 'zod';

export const InsertPostReqSchema = z.object({
  title: z.string(),
  description: z.string(),
  tagIds: z.array(z.string().uuid()).optional()
});
