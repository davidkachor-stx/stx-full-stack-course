import { UserProfileInsertSchema, UserProfileSchema } from './UserProfile';

export interface IUserProfileRepo {
  createUserProfile(payload: UserProfileInsertSchema): Promise<UserProfileSchema>
}
