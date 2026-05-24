import { userProfileTable } from 'src/services/drizzle/schema';
import z from 'zod';

export const UserProfileSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.enum(['user', 'admin']),
  status: z.enum(['active', 'inactive'])
});

export const UserProfileShortSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string(),
  lastName: z.string()
});

export type UserProfilePage = {
  data: UserProfileSchema[],
  total: number,
  page: number
}

export type UserProfileInsertSchema = typeof userProfileTable.$inferInsert

export type UserProfileSchema = z.infer<typeof UserProfileSchema>
export type UserProfileShortSchema = z.infer<typeof UserProfileShortSchema>

export const UserProfileSortParamsSchema = z.array(z.enum([
  'asc:email', 'desc:email',
  'asc:firstName', 'desc:firstName',
  'asc:lastName', 'desc:lastName',
  'asc:role', 'desc:role',
  'asc:status', 'desc:status'
]));

export type UserProfileSortParams = z.infer<typeof UserProfileSortParamsSchema>