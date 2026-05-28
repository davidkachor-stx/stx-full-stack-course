import { UserInvitationInsertSchema, UserInvitationSchema } from './UserInvitation';

export interface IUserInvitationRepo {
  createUserInvitation(payload: UserInvitationInsertSchema): Promise<UserInvitationSchema>,
  updateUserInvitation(
    id: string,
    payload: Partial<UserInvitationInsertSchema>
  ): Promise<UserInvitationSchema>,
  getUserInvitations(): Promise<UserInvitationSchema[]>
  getPendingInvitation(email: string): Promise<UserInvitationSchema | null>
}
