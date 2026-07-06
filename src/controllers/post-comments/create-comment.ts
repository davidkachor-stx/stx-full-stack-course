import { IRealtimePublisher } from 'src/services/realtime/realtime.service';
import { commentRealtimeEvent } from 'src/ws/entities/comment';
import { IPostCommentRepo } from 'src/types/post-comment/IPostCommentRepo';
import { PostCommentInsertModel } from 'src/types/post-comment/PostComment';

export async function createComment(params: {
  postCommentsRepo: IPostCommentRepo;
  realtime: IRealtimePublisher;
  insertModel: PostCommentInsertModel;
}) {
  const comment = await params.postCommentsRepo.createComment(params.insertModel);
  const event = commentRealtimeEvent('created', comment);
  if (event) {
    await params.realtime.publish(event);
  }
  return comment;
}
