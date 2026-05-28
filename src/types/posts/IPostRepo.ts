import { PostModel, PostInsertModel, PostWithCommentsModel, PostPage } from './Post';

export interface IPostRepo {
  createPost(post: PostInsertModel): Promise<PostModel>;
  getPosts(): Promise<PostModel[]>;
  getPostsPaginated(params: { 
    limit: number; 
    page: number,
    search?: string
    minCommentsCount: number
   }): Promise<PostPage>;
  getPostById(id: PostModel['id']): Promise<PostWithCommentsModel | null>;
  updatePost(id: PostModel['id'], data: Partial<PostInsertModel>): Promise<PostModel | null>;
  deletePost(id: PostModel['id']): Promise<PostModel | null>;
}