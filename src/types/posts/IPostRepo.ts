import { PostModel, PostInsertModel, PostShortModel, PostWithCommentsModel } from './Post';

export interface IPostRepo {
  createPost(post: PostInsertModel): Promise<PostModel>;
  getPosts(): Promise<PostModel[]>;
  getPostsShortList(params?: {
    minDate?: Date
    maxDate?: Date
  }): Promise<PostShortModel[]>;
  getPostById(id: PostModel['id']): Promise<PostWithCommentsModel | undefined>;
  updatePost(id: PostModel['id'], data: Partial<PostInsertModel>): Promise<PostModel | undefined>;
}