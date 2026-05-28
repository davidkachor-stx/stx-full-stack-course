import { HttpError } from 'src/api/errors/HttpError';
import { IPostCommentRepo } from 'src/types/post-comment/IPostCommentRepo';
import { PostCommentModel } from 'src/types/post-comment/PostComment';

export async function deleteComment(params: {
  id: PostCommentModel['id'];
  postCommentsRepo: IPostCommentRepo;
}) {
  const comment = await params.postCommentsRepo.deleteComment(params.id);
  if (!comment) {
    throw new HttpError(404, 'Comment not found');
  }
  return comment;
}
