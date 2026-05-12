import { HttpError } from 'src/api/errors/HttpError';
import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostModel } from 'src/types/posts/Post';

export async function getPostById(params: {
  postsRepo: IPostRepo;
  postId: PostModel['id'];
}) {
  const post = await params.postsRepo.getPostById(params.postId);
  if (!post) {
    throw new HttpError(404, 'Post not found');
  }
  return post;
}