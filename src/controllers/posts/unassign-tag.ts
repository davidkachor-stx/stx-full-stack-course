import { HttpError } from 'src/errors/HttpError';
import { ITagsToPostsRepo } from 'src/types/tag/ITagsToPostsRepo';
import { PostModel } from 'src/types/posts/Post';
import { TagModel } from 'src/types/tag/Tag';

export async function unassignTag(params: {
  tagsToPostsRepo: ITagsToPostsRepo;
  postId: PostModel['id'];
  tagId: TagModel['id'];
}) {
  const removed = await params.tagsToPostsRepo.unassign(params.postId, params.tagId);
  if (!removed) {
    throw new HttpError(404, 'Tag assignment not found');
  }

  return true;
}
