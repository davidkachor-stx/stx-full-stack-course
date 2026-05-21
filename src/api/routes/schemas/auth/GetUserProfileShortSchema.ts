import z from 'zod';

export const GetUserProfileShortResSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  id: z.string()
});