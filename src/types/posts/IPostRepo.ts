import { PostModel, PostInsertModel, PostShortModel } from './Post';

export interface IPostRepo {
  createPost(post: PostInsertModel): Promise<PostModel>;
  getPosts(): Promise<PostModel[]>;
  getPostsShortList(params?: {
    minDate?: Date
    maxDate?: Date
  }): Promise<PostShortModel[]>;
  getPostById(id: PostModel['id']): Promise<PostModel | null>;
  updatePost(post: PostModel): Promise<PostModel | null>;
}