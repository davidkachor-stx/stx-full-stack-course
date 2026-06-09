import { PostModel, PostInsertModel, PostWithCommentsModel, PostPage } from './Post';
import { TagModel } from '../tag/Tag';
import { DbClient } from '../ITransaction';

export interface IPostRepo {
  createPost(post: PostInsertModel, tx?: DbClient): Promise<PostModel>;
  getPosts(): Promise<PostModel[]>;
  getPostsPaginated(params: {
    limit: number;
    page: number,
    search?: string
    minCommentsCount: number
    tagIds: TagModel['id'][]
   }): Promise<PostPage>;
  getPostById(id: PostModel['id']): Promise<PostWithCommentsModel | null>;
  updatePost(id: PostModel['id'], data: Partial<PostInsertModel>): Promise<PostModel | null>;
  deletePost(id: PostModel['id']): Promise<PostModel | null>;
  deletePostsByUserId(userID: string, tx?: DbClient): Promise<void>;
}