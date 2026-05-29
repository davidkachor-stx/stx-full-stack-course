import { FastifyInstance, preHandlerAsyncHookHandler } from 'fastify';
import { HttpError } from 'src/errors/HttpError';

export function createPostHook (params: {
  availableForAdmin?: boolean
  fastify: FastifyInstance
}): preHandlerAsyncHookHandler {
  return async request => {
    const { availableForAdmin = false, fastify } = params;

    const postId = typeof request.params === 'object' && request.params && 'postId' in request.params 
    ? request.params.postId as string
    : null; 

    if (!postId) {
      throw new HttpError(400, 'Post ID is required');
    }

    const post = await fastify.repos.postsRepo.getPostById(postId);

    if (!post) {
      throw new HttpError(404, 'Post not found');
    }

    const ownerCondition = post.userID === request.user?.id;
    const adminCondition = availableForAdmin && request.user?.role === 'admin';

    if (ownerCondition || adminCondition) {
      return;
    }

    throw new HttpError(403, 'You cannot access this post');
  };
}