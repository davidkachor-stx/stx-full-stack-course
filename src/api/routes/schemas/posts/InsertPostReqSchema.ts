import { PostInsertModel } from 'src/types/posts/Post';
import { z } from 'zod';

export const InsertPostReqSchema: z.ZodType<PostInsertModel> = z.object({
  title: z.string(),
  description: z.string()
});