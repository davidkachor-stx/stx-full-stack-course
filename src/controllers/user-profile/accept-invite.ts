import { HttpError } from 'src/api/errors/HttpError';
import { IUserInvitationRepo } from 'src/types/user-invitation/IUserInvitationRepo';
import { UserProfileInsertSchema } from 'src/types/user-profile/UserProfile';
import crypto from 'crypto';
import { createUserProfileController } from './create-user-profile';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';
import { SupabaseClient } from '@supabase/supabase-js';

type Payload = Omit<UserProfileInsertSchema, 'id'> & { 
  password: string, 
  invitationExpireAt: Date,
  signature: string
}

export async function acceptInvite(params: {
  userInvitationRepo: IUserInvitationRepo
  supabaseClient: SupabaseClient
  userProfileRepo: IUserProfileRepo
  payload: Payload
}) {
  const { 
    userInvitationRepo, 
    payload, 
    userProfileRepo,
    supabaseClient
   } = params;

  const pendingInvitation = await userInvitationRepo.getPendingInvitation(payload.email);

  if (!pendingInvitation) {
    throw new HttpError(404, 'Invitation not found or is expired');
  }

  if (pendingInvitation.expireAt < new Date()) {
    await userInvitationRepo.updateUserInvitation(
      pendingInvitation.id,
      { status: 'expired' }
    );
    throw new HttpError(404, 'Invitation is expired');
  }

  const signature = crypto.createHmac('sha256', process.env.SIGNATURE_KEY)
    .update(payload.email)
    .update(payload.invitationExpireAt.toISOString())
    .digest('hex');

  if (signature !== payload.signature) {
    throw new HttpError(400, 'Invalid signature');
  }

  await userInvitationRepo.updateUserInvitation(
    pendingInvitation.id,
    { status: 'accepted' }
  );

  return createUserProfileController({
    payload: {
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      password: payload.password
    },
    userProfileRepo,
    supabaseClient
  });
}