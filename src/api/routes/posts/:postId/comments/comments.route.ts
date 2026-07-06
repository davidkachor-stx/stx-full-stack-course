import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { GetSinglePostCommentResSchema } from '../../../schemas/post-comments/GetSinglePostCommentResSchema';
import { InsertPostCommentReqSchema } from '../../../schemas/post-comments/InsertPostCommentReqSchema';
import { createComment } from 'src/controllers/post-comments/create-comment';
import { getCommentsByPostId } from 'src/controllers/post-comments/get-comments-by-post-id';
import { getPostById } from 'src/controllers/posts/get-post-by-id';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.get('/', {
    schema: {
      response: {
        200: z.array(GetSinglePostCommentResSchema)
      },
      params: z.object({
        postId: z.string().uuid()
      })
    }
  }, async req => {
    const comments = await getCommentsByPostId({
      postCommentsRepo: fastify.repos.postCommentsRepo,
      postId: req.params.postId
    });
    return comments;
  });

  fastify.post('/', {
    schema: {
      response: {
        200: GetSinglePostCommentResSchema
      },
      params: z.object({
        postId: z.string().uuid()
      }),
      body: InsertPostCommentReqSchema
    }
  }, async req => {
    await getPostById({
      postsRepo: fastify.repos.postsRepo,
      postId: req.params.postId
    });
    const comment = await createComment({
      postCommentsRepo: fastify.repos.postCommentsRepo,
      realtime: fastify.realtime,
      insertModel: {
        postId: req.params.postId,
        text: req.body.text,
        userID: req.user?.id
      }
    });
    return comment;
  });
};

export default routes;
