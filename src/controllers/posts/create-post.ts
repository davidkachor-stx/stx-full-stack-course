import { IPostRepo } from 'src/types/posts/IPostRepo';
import { PostInsertModel } from 'src/types/posts/Post';

export async function createPost(params: {
  postsRepo: IPostRepo;
  insertModel: PostInsertModel;
}) {
  const post = await params.postsRepo.createPost(params.insertModel);
  return post;
}