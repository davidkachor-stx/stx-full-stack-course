import { z } from 'zod';

export const AcceptInviteReqSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  invitationExpireAt: z.coerce.date(),
  signature: z.string()
});
