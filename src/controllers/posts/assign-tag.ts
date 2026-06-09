import { HttpError } from 'src/errors/HttpError';
import { isUniqueViolation } from 'src/errors/isUniqueViolation';
import { ITagRepo } from 'src/types/tag/ITagRepo';
import { ITagsToPostsRepo } from 'src/types/tag/ITagsToPostsRepo';
import { PostModel } from 'src/types/posts/Post';
import { TagModel } from 'src/types/tag/Tag';

export async function assignTag(params: {
  tagsToPostsRepo: ITagsToPostsRepo;
  tagsRepo: ITagRepo;
  postId: PostModel['id'];
  tagId: TagModel['id'];
}) {
  const tag = await params.tagsRepo.getTagById(params.tagId);
  if (!tag) {
    throw new HttpError(404, 'Tag not found');
  }

  try {
    return await params.tagsToPostsRepo.assign(params.postId, params.tagId);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new HttpError(409, 'Tag is already assigned to this post', error);
    }
    throw error;
  }
}
