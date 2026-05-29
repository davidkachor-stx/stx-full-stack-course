import { HttpError } from 'src/api/errors/HttpError';
import { IAuthService } from 'src/services/supabase/supabase.service';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';

export async function reactivateUserProfile(params: {
  userID: string,
  currentUserID: string,
  authService: IAuthService,
  userProfileRepo: IUserProfileRepo,
}) {
  const { userID, currentUserID, authService, userProfileRepo } = params;

  if (userID === currentUserID) {
    throw new HttpError(403, 'You cannot reactivate your own account');
  }

  await authService.unbanUser(userID);

  try {
    return await userProfileRepo.updateUserProfile(userID, { status: 'active' });
  } catch (err) {
    // Attempt to rollback Supabase unban if database update fails
    await authService.banUser(userID);
    throw new HttpError(500, 'Failed to reactivate user profile in database', { details: (err as Error).message });
  }
}