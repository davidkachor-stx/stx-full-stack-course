import z from 'zod';
import { GetUserProfileResSchema } from './GetUserProfileResSchema';

export const SignUpResSchema = z.object({
  token: z.string(),
  user: GetUserProfileResSchema
});