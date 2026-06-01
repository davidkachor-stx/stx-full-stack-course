import { z } from 'zod';
import { GetUserProfileShortResSchema } from '../user-profile/GetUserProfileShortSchema';
import { TagShortSchema } from 'src/types/tag/Tag';

export const GetPostShortResSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  commentsCount: z.number(),
  creator: GetUserProfileShortResSchema,
  tags: z.array(TagShortSchema)
});