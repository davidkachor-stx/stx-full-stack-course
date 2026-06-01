import { PostModel, PostInsertModel, PostWithCommentsModel, PostPage } from './Post';
import { TagModel, TagsToPostModel } from '../tag/Tag';

export interface IPostRepo {
  createPost(post: PostInsertModel, tagIds?: TagModel['id'][]): Promise<PostModel>;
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
  assignTag(postId: PostModel['id'], tagId: TagModel['id']): Promise<TagsToPostModel>;
  unassignTag(postId: PostModel['id'], tagId: TagModel['id']): Promise<boolean>;
}