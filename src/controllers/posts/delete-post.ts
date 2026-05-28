import { HttpError } from 'src/api/errors/HttpError';
import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostModel } from 'src/types/posts/Post';

export async function deletePost(params: {
  id: PostModel['id'];
  postsRepo: IPostRepo;
}) {
  const post = await params.postsRepo.deletePost(params.id);
  if (!post) {
    throw new HttpError(404, 'Post not found');
  }
  return post;
}
