import { PostModel, PostInsertModel, PostShortModel, PostWithCommentsModel, PostPage } from './Post';

export interface IPostRepo {
  createPost(post: PostInsertModel): Promise<PostModel>;
  getPosts(): Promise<PostModel[]>;
  getPostsPaginated(params: { limit: number; page: number }): Promise<PostPage>;
  getPostsShortList(params?: {
    minDate?: Date
    maxDate?: Date
  }): Promise<PostShortModel[]>;
  getPostById(id: PostModel['id']): Promise<PostWithCommentsModel | null>;
  updatePost(id: PostModel['id'], data: Partial<PostInsertModel>): Promise<PostModel | null>;
}