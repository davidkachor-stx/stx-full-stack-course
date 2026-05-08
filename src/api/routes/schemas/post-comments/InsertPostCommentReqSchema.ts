import { z } from 'zod';

export const InsertPostCommentReqSchema = z.object({
  text: z.string().max(300)
});
