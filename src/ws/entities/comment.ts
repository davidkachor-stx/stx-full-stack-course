import { z } from 'zod';
import { RealtimeEventInput, roomName } from 'src/types/realtime/RealtimeEvent';
import { PostCommentModel } from 'src/types/post-comment/PostComment';

/**
 * Comment realtime entity: maps a comment mutation onto a generic
 * RealtimeEvent (room + event name + payload). One file per realtime entity
 * lives under `ws/entities`; the entity-agnostic publisher and WebSocket relay
 * stay unaware of comments.
 */

export type CommentAction = 'created' | 'updated' | 'deleted';

/** Shape delivered to clients — dates are serialized to ISO strings over JSON. */
export const CommentPayloadSchema = z.object({
  id: z.string().uuid(),
  postId: z.string().uuid().nullable(),
  text: z.string(),
  userID: z.string().nullable(),
  createdAt: z.string().nullable(),
  updatedAt: z.string().nullable()
});

export type CommentPayload = z.infer<typeof CommentPayloadSchema>;

function toPayload(comment: PostCommentModel): CommentPayload {
  return {
    id: comment.id,
    postId: comment.postId,
    text: comment.text,
    userID: comment.userID,
    createdAt: comment.createdAt ? comment.createdAt.toISOString() : null,
    updatedAt: comment.updatedAt ? comment.updatedAt.toISOString() : null
  };
}

/**
 * Builds the realtime event for a comment mutation, or `null` when the comment
 * has no post to route it to. Clients receive it in the `post:<postId>` room —
 * the same room `room:subscribe` with `{ entity: 'post', id }` joins.
 */
export function commentRealtimeEvent(
  action: CommentAction,
  comment: PostCommentModel
): RealtimeEventInput | null {
  if (!comment.postId) {
    return null;
  }

  return {
    room: roomName('post', comment.postId),
    event: `comment.${action}`,
    payload: toPayload(comment)
  };
}
