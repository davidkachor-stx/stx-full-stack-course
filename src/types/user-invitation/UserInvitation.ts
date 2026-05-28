import { userInvitationTable } from 'src/services/drizzle/schema';
import z from 'zod';

export const UserInvitationSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  expireAt: z.coerce.date(),
  status: z.enum(['pending', 'expired', 'revoked', 'accepted']),
  createdAt: z.coerce.date().nullable(),
  updatedAt: z.coerce.date().nullable()
});

export type UserInvitationInsertSchema = typeof userInvitationTable.$inferInsert

export type UserInvitationSchema = z.infer<typeof UserInvitationSchema>
