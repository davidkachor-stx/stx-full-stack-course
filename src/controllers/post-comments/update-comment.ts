import { IPostCommentRepo } from 'src/types/post-comment/IPostCommentRepo';
import { PostCommentInsertModel, PostCommentModel } from 'src/types/post-comment/PostComment';

export async function updateComment(params: {
  id: PostCommentModel['id'];
  postCommentsRepo: IPostCommentRepo;
  updateModel: Partial<PostCommentInsertModel>;
}) {
  const comment = await params.postCommentsRepo.updateComment(params.id, params.updateModel);
  return comment;
}
