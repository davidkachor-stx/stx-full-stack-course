import { HttpError } from 'src/errors/HttpError';
import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostModel } from 'src/types/posts/Post';
import { TagModel } from 'src/types/tag/Tag';

export async function unassignTag(params: {
  postsRepo: IPostRepo;
  postId: PostModel['id'];
  tagId: TagModel['id'];
}) {
  const removed = await params.postsRepo.unassignTag(params.postId, params.tagId);
  if (!removed) {
    throw new HttpError(404, 'Tag assignment not found');
  }

  return true;
}
