import { IUserInvitationRepo } from 'src/types/user-invitation/IUserInvitationRepo';

export function getUserInvitations(params: {
  userInvitationRepo: IUserInvitationRepo
}) {
  const { userInvitationRepo } = params;
  return userInvitationRepo.getUserInvitations();
}
