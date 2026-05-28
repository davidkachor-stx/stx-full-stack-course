import { Resend } from 'resend';
import crypto from 'crypto';
import { IUserInvitationRepo } from 'src/types/user-invitation/IUserInvitationRepo';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';
import { HttpError } from 'src/api/errors/HttpError';

export async function inviteUserProfile(params: {
  origin: string
  email: string
  userInvitationRepo: IUserInvitationRepo
  userProfileRepo: IUserProfileRepo
  emailService: Resend
}) {
  const { email, userInvitationRepo, userProfileRepo, emailService } = params;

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
  
  const signature = crypto.createHmac('sha256', process.env.SIGNATURE_KEY)
    .update(email)
    .update(expireAt.toISOString())
    .digest('hex');

  const url = new URL('/auth/signup', params.origin);
  url.searchParams.set('signature', signature);
  url.searchParams.set('email', email);
  url.searchParams.set('expireAt', expireAt.toISOString());

  const emailResponse = await emailService.emails.send({
    from: process.env.RESEND_SENDER_EMAIL,
    to: email,
    subject: 'Invite to join',
    text: `Please click the link below to join the app. Link expires in 24 hours.\n\n${url}`
  });

  if (emailResponse.error) {
    throw new   HttpError(500, 'Failed to send email', { details: emailResponse.error.message });
  }

  const newInvitation = await userInvitationRepo.createUserInvitation({ email, expireAt });

  return newInvitation;
}