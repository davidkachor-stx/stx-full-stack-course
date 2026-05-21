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

  const createUserResult = await supabaseClient.auth.admin.createUser({
    email: payload.email,
    password: payload.password,
    user_metadata: {
      first_name: payload.firstName,
      last_name: payload.lastName
    }
  });

  if (createUserResult.error) {
    throw new HttpError(500, 'Failed to sign up', createUserResult.error);
  }

  let user: Awaited<ReturnType<typeof userProfileRepo.createUserProfile>> | null = null;

  try {
  const { password, ...insert } = payload;

    user = await userProfileRepo.createUserProfile({
      id: createUserResult.data.user.id,
      ...insert
    });
  } catch (err) {
    await supabaseClient.auth.admin.deleteUser(createUserResult.data.user.id);
    throw err;
  }

  if (!user) {
    throw new HttpError(500, 'Failed to create user');
  }

  const signInResult = await supabaseClient.auth.signInWithPassword({
    email: payload.email,
    password: payload.password
  });

  if (signInResult.error) {
    throw new HttpError(500, 'Failed to sign in', signInResult.error);
  }

  return {
    user,
    accessToken: signInResult.data.session.access_token,
    refreshToken: signInResult.data.session.refresh_token
  };
}