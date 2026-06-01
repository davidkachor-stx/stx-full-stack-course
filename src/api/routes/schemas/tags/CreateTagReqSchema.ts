import { z } from 'zod';

export const CreateTagReqSchema = z.object({
  name: z.string().min(1).max(255)
});
