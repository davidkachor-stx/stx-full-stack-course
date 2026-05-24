import z from 'zod';

export const GetUserProfileResSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.enum(['user', 'admin']),
  status: z.enum(['active', 'inactive'])
});