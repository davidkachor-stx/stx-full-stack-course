import { FastifyInstance, preHandlerAsyncHookHandler } from 'fastify';
import { HttpError } from 'src/errors/HttpError';

export function createPostCommentHook (params: {
  availableForAdmin?: boolean
  fastify: FastifyInstance
}): preHandlerAsyncHookHandler {
  return async request => {
    const { availableForAdmin = false, fastify } = params;

    const commentId = typeof request.params === 'object' && request.params && 'commentId' in request.params 
    ? request.params.commentId as string
    : null;

    if (!commentId) {
      throw new HttpError(400, 'Post Comment ID is required');
    }

    const postComment = await fastify.repos.postCommentsRepo.getCommentById(commentId);

    if (!postComment) {
      throw new HttpError(404, 'Post Comment not found');
    }

    const ownerCondition = postComment.userID === request.user?.id;
    const adminCondition = availableForAdmin && request.user?.role === 'admin';

    if (ownerCondition || adminCondition) {
      return;
    }

    throw new HttpError(403, 'You cannot access this comment');
  };
}