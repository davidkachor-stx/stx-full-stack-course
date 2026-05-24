import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';

export function getUserProfilesPaginated(params: {
  userProfileRepo: IUserProfileRepo,
  page: number,
  pageSize: number
}) {
  const { userProfileRepo, page, pageSize } = params;
  return userProfileRepo.getUserProfilesPaginated({ page, pageSize });
};