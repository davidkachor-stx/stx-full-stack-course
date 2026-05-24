import { z } from 'zod';
import { GetUserProfileResSchema } from './GetUserProfileResSchema';

export const GetUserPaginatedListResSchema = z.object({
  data:z.array(GetUserProfileResSchema),
  total: z.number(),
  page: z.number()
});