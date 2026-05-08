import { z } from 'zod';

export const PatchPostCommentReqSchema = z.object({
  text: z.string().max(300).optional()
});
