import z from 'zod';
import { GetUserProfileResSchema } from './GetUserProfileResSchema';

export const SignUpResSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  user: GetUserProfileResSchema
});