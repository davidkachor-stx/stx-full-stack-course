import { SupabaseClient } from '@supabase/supabase-js';
import { HttpError } from 'src/api/errors/HttpError';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';

export async function reactivateUserProfile(params: {
  userID: string,
  currentUserID: string,
  supabaseClient: SupabaseClient,
  userProfileRepo: IUserProfileRepo,
}) {
  const { userID, currentUserID, supabaseClient, userProfileRepo } = params;

  if (userID === currentUserID) {
    throw new HttpError(403, 'You cannot reactivate your own account');
  }

  const HUNDRED_YEARS_IN_HOURS = 100 * 365 * 24;

  const supabaseResult = await supabaseClient.auth.admin.updateUserById(userID, {
    ban_duration: 'none'
  });

  if (supabaseResult.error) {
    throw new HttpError(500, 'Failed to reactivate user in Supabase', { details: supabaseResult.error.message });
  }

  try {
    return await userProfileRepo.updateUserProfile(userID, { status: 'active' });
  } catch (err) {
    // Attempt to rollback Supabase unban if database update fails
    await supabaseClient.auth.admin.updateUserById(userID, { ban_duration: `${HUNDRED_YEARS_IN_HOURS}h` });
    throw new HttpError(500, 'Failed to reactivate user profile in database', { details: (err as Error).message });
  }
}