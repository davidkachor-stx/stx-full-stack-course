import { z } from 'zod';

export const GetSinglePostResSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
  userID: z.string().nullable()
});