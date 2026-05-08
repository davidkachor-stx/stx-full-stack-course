import { IPostCommentRepo } from 'src/types/post-comment/IPostCommentRepo';
import { PostCommentInsertModel } from 'src/types/post-comment/PostComment';

export async function createComment(params: {
  postCommentsRepo: IPostCommentRepo;
  insertModel: PostCommentInsertModel;
}) {
  const comment = await params.postCommentsRepo.createComment(params.insertModel);
  return comment;
}
