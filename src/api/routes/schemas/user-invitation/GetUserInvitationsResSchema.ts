import { z } from 'zod';

export const GetUserInvitationResSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  expireAt: z.coerce.date(),
  status: z.enum(['pending', 'revoked', 'accepted']),
  createdAt: z.coerce.date().nullable(),
  updatedAt: z.coerce.date().nullable()
});

export const GetUserInvitationsResSchema = z.array(GetUserInvitationResSchema);
