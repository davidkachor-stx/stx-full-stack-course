import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { GetSinglePostCommentResSchema } from '../../../../schemas/post-comments/GetSinglePostCommentResSchema';
import { PatchPostCommentReqSchema } from '../../../../schemas/post-comments/PatchPostCommentReqSchema';
import { updateComment } from 'src/controllers/post-comments/update-comment';
import { deleteComment } from 'src/controllers/post-comments/delete-comment';
import { HttpError } from 'src/errors/HttpError';
import { createPostCommentHook } from 'src/api/hooks/post-comment.hook';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.patch('/', {
    preHandler: [createPostCommentHook({ fastify })],
    schema: {
      response: {
        200: GetSinglePostCommentResSchema
      },
      params: z.object({
        postId: z.string().uuid(),
        commentId: z.string().uuid()
      }),
      body: PatchPostCommentReqSchema
    }
  }, async req => {
    const comment = await updateComment({
      postCommentsRepo: fastify.repos.postCommentsRepo,
      realtime: fastify.realtime,
      id: req.params.commentId,
      updateModel: req.body
    });
    if (!comment) {
      throw new HttpError(404, 'Comment not found');
    }
    return comment;
  });

  fastify.delete('/', {
    preHandler: [createPostCommentHook({ fastify, availableForAdmin: true })],
    schema: {
      response: {
        200: z.boolean()
      },
      params: z.object({
        postId: z.string().uuid(),
        commentId: z.string().uuid()
      })
    }
  }, async req => {
    const comment = await deleteComment({
      postCommentsRepo: fastify.repos.postCommentsRepo,
      realtime: fastify.realtime,
      id: req.params.commentId
    });
    return comment;
  });
};

export default routes;
