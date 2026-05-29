import { HttpError } from 'src/api/errors/HttpError';
import { IAuthService } from 'src/services/supabase/supabase.service';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';

export async function deactivateUserProfile(params: {
  userID: string,
  currentUserID: string,
  userProfileRepo: IUserProfileRepo,
  authService: IAuthService
}) {
  const { userProfileRepo, authService, userID, currentUserID } = params;

  if (userID === currentUserID) {
    throw new HttpError(403, 'You cannot deactivate your own account');
  }

  const targetUser = await userProfileRepo.getUserProfileByID(userID);

  if (!targetUser) {
    throw new HttpError(404, 'User not found');
  }

  if (targetUser.role === 'admin') {
    throw new HttpError(403, 'You cannot deactivate another admin');
  }

  await authService.banUser(userID);

  try {
    return await userProfileRepo.updateUserProfile(userID, { status: 'inactive' });
  } catch (err) {
    // Attempt to rollback Supabase ban if database update fails
    await authService.unbanUser(userID);
    throw new HttpError(500, 'Failed to deactivate user profile in database', { details: (err as Error).message });
  }
}