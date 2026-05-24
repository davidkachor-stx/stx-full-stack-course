import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';
import { UserProfileSortParams } from 'src/types/user-profile/UserProfile';

export function getUserProfilesPaginated(params: {
  userProfileRepo: IUserProfileRepo,
  page: number,
  pageSize: number,
  search?: string
  orderBy?: UserProfileSortParams
}) {
  const { userProfileRepo, page, pageSize, search, orderBy } = params;
  return userProfileRepo.getUserProfilesPaginated({ page, pageSize, search, orderBy });
};