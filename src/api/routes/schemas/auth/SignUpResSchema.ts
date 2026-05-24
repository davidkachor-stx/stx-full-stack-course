import z from 'zod';
import { GetUserProfileResSchema } from '../user-profile/GetUserProfileResSchema';

export const SignUpResSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  user: GetUserProfileResSchema
});