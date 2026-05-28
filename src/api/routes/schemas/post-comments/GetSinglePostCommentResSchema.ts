import { z } from 'zod';

export const GetSinglePostCommentResSchema = z.object({
  id: z.string().uuid(),
  postId: z.string().uuid().nullable(),
  text: z.string(),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
  userID: z.string().nullable()
});
