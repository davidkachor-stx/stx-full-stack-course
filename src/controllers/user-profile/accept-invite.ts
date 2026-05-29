import { HttpError } from 'src/errors/HttpError';
import { IUserInvitationRepo } from 'src/types/user-invitation/IUserInvitationRepo';
import { UserProfileInsertSchema } from 'src/types/user-profile/UserProfile';
import { createUserProfileController } from './create-user-profile';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';
import { IAuthService } from 'src/services/supabase/supabase.service';
import { ISignatureService } from 'src/services/signature/signature.service';

type Payload = Omit<UserProfileInsertSchema, 'id'> & { 
  password: string, 
  invitationExpireAt: Date,
  signature: string
}

export async function acceptInvite(params: {
  userInvitationRepo: IUserInvitationRepo
  authService: IAuthService
  userProfileRepo: IUserProfileRepo
  signatureService: ISignatureService
  payload: Payload
}) {
  const {
    userInvitationRepo,
    payload,
    userProfileRepo,
    authService,
    signatureService
   } = params;

  const pendingInvitation = await userInvitationRepo.getPendingInvitation(payload.email);

  if (!pendingInvitation) {
    throw new HttpError(404, 'Invitation not found');
  }

  if (pendingInvitation.expireAt < new Date()) {
    throw new HttpError(400, 'Invitation is expired');
  }

  const signature = signatureService.generate(
    payload.email,
    payload.invitationExpireAt.toISOString()
  );

  if (!signatureService.isEqual(signature, payload.signature)) {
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
    authService
  });
}