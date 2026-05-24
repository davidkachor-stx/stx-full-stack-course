import { SupabaseClient } from '@supabase/supabase-js';
import { HttpError } from 'src/api/errors/HttpError';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';

export async function deactivateUserProfile(params: {
  userID: string,
  currentUserID: string,
  userProfileRepo: IUserProfileRepo,
  supabaseClient: SupabaseClient
}) {
  const { userProfileRepo, supabaseClient, userID, currentUserID } = params;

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

  const HUNDRED_YEARS_IN_HOURS = 100 * 365 * 24;

  const supabaseResult = await supabaseClient.auth.admin.updateUserById(userID, {
    ban_duration: `${HUNDRED_YEARS_IN_HOURS}h`
  });

  if (supabaseResult.error) {
    throw new HttpError(500, 'Failed to deactivate user in Supabase', { details: supabaseResult.error.message });
  }

  try {
    return await userProfileRepo.updateUserProfile(userID, { status: 'inactive' });
  } catch (err) {
    // Attempt to rollback Supabase ban if database update fails
    await supabaseClient.auth.admin.updateUserById(userID, { ban_duration: 'none' });
    throw new HttpError(500, 'Failed to deactivate user profile in database', { details: (err as Error).message });
  }
}