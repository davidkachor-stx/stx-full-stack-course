import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostInsertModel, PostModel } from 'src/types/posts/Post';

export async function updatePost(params: {
  id: PostModel['id'];
  postsRepo: IPostRepo;
  updateModel: Partial<PostInsertModel>;
}) {
  const post = await params.postsRepo.updatePost(params.id, params.updateModel);
  return post;
} 