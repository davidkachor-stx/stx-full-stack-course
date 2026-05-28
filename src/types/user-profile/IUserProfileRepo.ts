import { UserProfileInsertSchema, UserProfilePage, UserProfileSchema, UserProfileSortParams } from './UserProfile';

export interface IUserProfileRepo {
  createUserProfile(payload: UserProfileInsertSchema): Promise<UserProfileSchema>,
  updateUserProfile(
    id: string,
    payload: Partial<UserProfileInsertSchema>
  ): Promise<UserProfileSchema>,
  getUserProfileByID(id: string): Promise<UserProfileSchema | null>,
  getUserProfileByEmail(email: string): Promise<UserProfileSchema | null>,
  getUserProfilesPaginated(params:{
    page: number, 
    pageSize: number,
    search?: string,
    orderBy?: UserProfileSortParams
  }): Promise<UserProfilePage>
}
