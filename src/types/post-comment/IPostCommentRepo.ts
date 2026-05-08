import { PostModel } from '../posts/Post';
import { PostCommentInsertModel, PostCommentModel } from './PostComment';

export interface IPostCommentRepo {
  createComment(comment: PostCommentInsertModel): Promise<PostCommentModel>;
  getCommentsByPostId(postId: PostModel['id']): Promise<PostCommentModel[]>;
  updateComment(
    id: PostCommentModel['id'],
    data: Partial<PostCommentInsertModel>
  ): Promise<PostCommentModel | null>;
}
