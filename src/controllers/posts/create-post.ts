import { HttpError } from 'src/errors/HttpError';
import { isForeignKeyViolation } from 'src/errors/isForeignKeyViolation';
import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostInsertModel } from 'src/types/posts/Post';

export async function createPost(params: {
  postsRepo: IPostRepo;
  insertModel: PostInsertModel;
  tagIds?: string[];
}) {
  try {
    const post = await params.postsRepo.createPost(params.insertModel, params.tagIds);
    return post;
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      throw new HttpError(400, 'One or more tags do not exist', error);
    }
    throw error;
  }
}