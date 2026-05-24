import { UserProfileInsertSchema, UserProfilePage, UserProfileSchema } from './UserProfile';

export interface IUserProfileRepo {
  createUserProfile(payload: UserProfileInsertSchema): Promise<UserProfileSchema>,
  getUserProfileByID(id: string): Promise<UserProfileSchema | null>,
  getUserProfilesPaginated(params:{
    page: number, 
    pageSize: number
  }): Promise<UserProfilePage>
}
