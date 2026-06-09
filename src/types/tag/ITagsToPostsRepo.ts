import { DbClient } from '../ITransaction';
import { PostModel } from '../posts/Post';
import { TagModel, TagsToPostModel } from './Tag';

export interface ITagsToPostsRepo {
  assign(postId: PostModel['id'], tagId: TagModel['id']): Promise<TagsToPostModel>;
  assignMany(postId: PostModel['id'], tagIds: TagModel['id'][], tx?: DbClient): Promise<void>;
  unassign(postId: PostModel['id'], tagId: TagModel['id']): Promise<boolean>;
}
