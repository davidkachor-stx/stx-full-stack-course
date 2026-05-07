import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostModel } from 'src/types/posts/Post';

export async function updatePost(params: {
  postsRepo: IPostRepo;
  updateModel: PostModel;
}) {
  const post = await params.postsRepo.updatePost(params.updateModel);
  return post;
} 