import { SupabaseClient } from '@supabase/supabase-js';
import { HttpError } from 'src/api/errors/HttpError';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';
import { UserProfileInsertSchema } from 'src/types/user-profile/UserProfile';

export async function createUserProfileController (params: {
  userProfileRepo: IUserProfileRepo,
  supabaseClient: SupabaseClient,
  payload: Omit<UserProfileInsertSchema, 'id'> & { password: string }
}) {
  const { userProfileRepo, payload, supabaseClient } = params;

  const { password, ...insert } = payload;

  const { data: { session } } = await supabaseClient.auth.signUp({
    email: payload.email,
    password
  });

  if (!session) {
    throw new HttpError(500, 'Failed to sign up');
  }

  try {
    const userProfile = await userProfileRepo.createUserProfile({
      id: session.user.id,
      ...insert
    });

    return {
      token: session.access_token,
      user: userProfile
    };
  } catch (err) {
    await supabaseClient.auth.admin.deleteUser(session.user.id);
    throw err;
  }
}