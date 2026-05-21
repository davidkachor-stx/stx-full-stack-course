import { z } from 'zod';
import { PostModel } from 'src/types/posts/Post';

export const GetSinglePostResSchema: z.ZodType<PostModel> = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
  userID: z.string().nullable()
});