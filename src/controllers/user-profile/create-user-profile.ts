import { HttpError } from 'src/api/errors/HttpError';
import { IAuthService } from 'src/services/supabase/supabase.service';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';
import { UserProfileInsertSchema } from 'src/types/user-profile/UserProfile';

export async function createUserProfileController (params: {
  userProfileRepo: IUserProfileRepo,
  authService: IAuthService,
  payload: Omit<UserProfileInsertSchema, 'id'> & { password: string }
}) {
  const { userProfileRepo, payload, authService } = params;

  const createdUser = await authService.createUser({
    email: payload.email,
    password: payload.password,
    firstName: payload.firstName,
    lastName: payload.lastName
  });

  let user: Awaited<ReturnType<typeof userProfileRepo.createUserProfile>> | null = null;

  try {
    const { password, ...insert } = payload;

    user = await userProfileRepo.createUserProfile({
      id: createdUser.id,
      ...insert
    });
  } catch (err) {
    await authService.deleteUser(createdUser.id);
    throw err;
  }

  if (!user) {
    throw new HttpError(500, 'Failed to create user');
  }

  const session = await authService.signInWithPassword({
    email: payload.email,
    password: payload.password
  });

  return {
    user,
    accessToken: session.accessToken,
    refreshToken: session.refreshToken
  };
}
