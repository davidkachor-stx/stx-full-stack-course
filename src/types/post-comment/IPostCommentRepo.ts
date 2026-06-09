import { DbClient } from '../ITransaction';
import { PostModel } from '../posts/Post';
import { PostCommentInsertModel, PostCommentModel } from './PostComment';

export interface IPostCommentRepo {
  createComment(comment: PostCommentInsertModel): Promise<PostCommentModel>;
  getCommentById(commentId: PostCommentModel['id']): Promise<PostCommentModel | null>;
  getCommentsByPostId(postId: PostModel['id']): Promise<PostCommentModel[]>;
  updateComment(
    id: PostCommentModel['id'],
    data: Partial<PostCommentInsertModel>
  ): Promise<PostCommentModel | null>;
  deleteComment(id: PostCommentModel['id']): Promise<PostCommentModel | null>;
  deleteCommentsByUserId(userID: string, tx?: DbClient): Promise<void>;
}
