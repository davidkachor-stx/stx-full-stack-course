import { HttpError } from 'src/errors/HttpError';
import { IRealtimePublisher } from 'src/services/realtime/realtime.service';
import { commentRealtimeEvent } from 'src/ws/entities/comment';
import { IPostCommentRepo } from 'src/types/post-comment/IPostCommentRepo';
import { PostCommentModel } from 'src/types/post-comment/PostComment';

export async function deleteComment(params: {
  id: PostCommentModel['id'];
  postCommentsRepo: IPostCommentRepo;
  realtime: IRealtimePublisher;
}) {
  const comment = await params.postCommentsRepo.deleteComment(params.id);
  if (!comment) {
    throw new HttpError(404, 'Comment not found');
  }
  const event = commentRealtimeEvent('deleted', comment);
  if (event) {
    await params.realtime.publish(event);
  }
  return true;
}
