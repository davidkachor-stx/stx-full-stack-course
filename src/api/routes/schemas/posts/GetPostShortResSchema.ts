import { z } from 'zod';
import { GetUserProfileShortResSchema } from '../auth/GetUserProfileShortSchema';

export const GetPostShortResSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  commentsCount: z.number(),
  creator: GetUserProfileShortResSchema
});