import { z } from 'zod';

export const AssignTagReqSchema = z.object({
  tagId: z.string().uuid()
});
