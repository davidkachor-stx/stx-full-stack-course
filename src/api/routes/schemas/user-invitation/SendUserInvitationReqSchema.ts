import { z } from 'zod';

export const SendUserInvitationReqSchema = z.object({
  email: z.string().email()
});
