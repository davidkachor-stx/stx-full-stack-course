import { UserProfileInsertSchema, UserProfileSchema } from './UserProfile';

export interface IUserProfileRepo {
  createUserProfile(payload: UserProfileInsertSchema): Promise<UserProfileSchema>,
  getUserProfileByID(id: string): Promise<UserProfileSchema | null>,
}
