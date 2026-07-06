import { IRealtimePublisher } from 'src/services/realtime/realtime.service';
import { commentRealtimeEvent } from 'src/ws/entities/comment';
import { IPostCommentRepo } from 'src/types/post-comment/IPostCommentRepo';
import { PostCommentInsertModel, PostCommentModel } from 'src/types/post-comment/PostComment';

export async function updateComment(params: {
  id: PostCommentModel['id'];
  postCommentsRepo: IPostCommentRepo;
  realtime: IRealtimePublisher;
  updateModel: Partial<PostCommentInsertModel>;
}) {
  const comment = await params.postCommentsRepo.updateComment(params.id, params.updateModel);
  const event = comment && commentRealtimeEvent('updated', comment);
  if (event) {
    await params.realtime.publish(event);
  }
  return comment;
}
