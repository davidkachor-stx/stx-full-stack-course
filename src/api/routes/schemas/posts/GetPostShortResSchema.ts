import { PostShortModel } from 'src/types/posts/Post';
import { z } from 'zod';

export const GetPostShortResSchema: z.ZodType<PostShortModel> = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  commentsCount: z.number()
});