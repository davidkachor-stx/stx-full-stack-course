import { PostInsertModel } from 'src/types/posts/Post';
import { z } from 'zod';

export const PatchPostReqSchema: z.ZodType<Partial<PostInsertModel>> = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional()
});