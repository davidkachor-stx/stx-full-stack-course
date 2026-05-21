import { z } from 'zod';
import { PostCommentModel } from 'src/types/post-comment/PostComment';

export const GetSinglePostCommentResSchema: z.ZodType<PostCommentModel> = z.object({
  id: z.string().uuid(),
  postId: z.string().uuid().nullable(),
  text: z.string(),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
  userID: z.string().nullable()
});
