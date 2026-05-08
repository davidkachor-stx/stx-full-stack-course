import { z } from 'zod';

export const GetSinglePostWithCommentsSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  createdAt: z.date().nullable(),
  updatedAt: z.date().nullable(),
  comments: z.array(z.object({
    id: z.string().uuid(),
    text: z.string(),
    createdAt: z.date().nullable(),
    updatedAt: z.date().nullable()
  }))
}); 