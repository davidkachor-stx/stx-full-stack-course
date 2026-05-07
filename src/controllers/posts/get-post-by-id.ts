import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostModel } from 'src/types/posts/Post';

export async function getPostById(params: {
  postsRepo: IPostRepo;
  postId: PostModel['id'];  
}) {
  const post = await params.postsRepo.getPostById(params.postId);
  return post;
}