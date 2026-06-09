import { HttpError } from 'src/errors/HttpError';
import { isForeignKeyViolation } from 'src/errors/isForeignKeyViolation';
import { ITransactionManager } from 'src/types/ITransaction';
import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostInsertModel } from 'src/types/posts/Post';
import { ITagsToPostsRepo } from 'src/types/tag/ITagsToPostsRepo';

export async function createPost(params: {
  postsRepo: IPostRepo;
  tagsToPostsRepo: ITagsToPostsRepo;
  transactionManager: ITransactionManager;
  insertModel: PostInsertModel;
  tagIds?: string[];
}) {
  try {
    return await params.transactionManager.execute(async ({ tx }) => {
      const post = await params.postsRepo.createPost(params.insertModel, tx);
      await params.tagsToPostsRepo.assignMany(post.id, params.tagIds ?? [], tx);
      return post;
    });
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      throw new HttpError(400, 'One or more tags do not exist', error);
    }
    throw error;
  }
}
