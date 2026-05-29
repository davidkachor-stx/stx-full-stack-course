import { IUserInvitationRepo } from 'src/types/user-invitation/IUserInvitationRepo';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';
import { IEmailService } from 'src/services/resend/resend.service';
import { ISignatureService } from 'src/services/signature/signature.service';
import { HttpError } from 'src/errors/HttpError';

export async function inviteUserProfile(params: {
  origin: string
  email: string
  userInvitationRepo: IUserInvitationRepo
  userProfileRepo: IUserProfileRepo
  emailService: IEmailService
  signatureService: ISignatureService
}) {
  const { email, userInvitationRepo, userProfileRepo, emailService, signatureService } = params;

  const existingUser = await userProfileRepo.getUserProfileByEmail(email);

  if (existingUser) {
    throw new HttpError(409, 'User with this email already exists');
  }

  const currentPendingInvitation = await userInvitationRepo.getPendingInvitation(email);

  if (currentPendingInvitation) {
    await userInvitationRepo.updateUserInvitation(
      currentPendingInvitation.id,
      { status: 'revoked' }
    );
  }

  const expireAt = new Date();
  expireAt.setDate(expireAt.getDate() + 1);
  
  const signature = signatureService.generate(email, expireAt.toISOString());

  const url = new URL('/auth/signup', params.origin);
  url.searchParams.set('signature', signature);
  url.searchParams.set('email', email);
  url.searchParams.set('expireAt', expireAt.toISOString());

  await emailService.sendTemplate({
    to: email,
    templateId: 'invite-to-join',
    variables: { URL: url.toString() }
  });

  const newInvitation = await userInvitationRepo.createUserInvitation({ email, expireAt });

  return newInvitation;
}