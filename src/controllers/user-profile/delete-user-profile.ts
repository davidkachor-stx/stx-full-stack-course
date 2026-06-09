import { HttpError } from 'src/errors/HttpError';
import { IAuthService } from 'src/services/supabase/supabase.service';
import { ITransactionManager } from 'src/types/ITransaction';
import { IPostCommentRepo } from 'src/types/post-comment/IPostCommentRepo';
import { IPostRepo } from 'src/types/posts/IPostRepo';
import { IUserProfileRepo } from 'src/types/user-profile/IUserProfileRepo';

export async function deleteUserProfile(params: {
  userID: string,
  currentUserID: string,
  userProfileRepo: IUserProfileRepo,
  postsRepo: IPostRepo,
  postCommentsRepo: IPostCommentRepo,
  transactionManager: ITransactionManager,
  authService: IAuthService
}) {
  const {
    userProfileRepo,
    postsRepo,
    postCommentsRepo,
    transactionManager,
    authService,
    userID,
    currentUserID
  } = params;

  if (userID === currentUserID) {
    throw new HttpError(403, 'You cannot delete your own account');
  }

  const targetUser = await userProfileRepo.getUserProfileByID(userID);

  if (!targetUser) {
    throw new HttpError(404, 'User not found');
  }

  if (targetUser.role === 'admin') {
    throw new HttpError(403, 'You cannot delete another admin');
  }

  await authService.banUser(userID);

  try {
    return await transactionManager.execute(async ({ tx }) => {
      const deletedUser = await userProfileRepo.softDeleteUserProfile(userID, tx);

      if (!deletedUser) {
        throw new HttpError(404, 'User not found');
      }

      await postsRepo.deletePostsByUserId(userID, tx);
      await postCommentsRepo.deleteCommentsByUserId(userID, tx);

      return deletedUser;
    });
  } catch (err) {
    // Roll back the Supabase ban if the database deletion fails
    await authService.unbanUser(userID);

    if (err instanceof HttpError) {
      throw err;
    }

    throw new HttpError(500, 'Failed to delete user profile in database', { details: (err as Error).message });
  }
}
