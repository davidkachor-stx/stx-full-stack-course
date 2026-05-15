import { PostPage } from 'src/types/posts/Post';
import { GetPostShortResSchema } from './GetPostShortResSchema';
import { z } from 'zod';

export const GetPostsPaginatedResSchema: z.ZodType<PostPage> = z.object({
  data: z.array(GetPostShortResSchema),
  page: z.number(),
  totalPages: z.number()
});