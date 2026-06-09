import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { assignTag } from 'src/controllers/posts/assign-tag';
import { AssignTagReqSchema } from '../../../schemas/posts/AssignTagReqSchema';
import { TagsToPostSchema } from 'src/types/tag/Tag';
import { createPostHook } from 'src/api/hooks/post.hook';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.post('/', {
    preHandler: [createPostHook({ fastify, availableForAdmin: true })],
    schema: {
      response: {
        200: TagsToPostSchema
      },
      params: z.object({
        postId: z.string().uuid()
      }),
      body: AssignTagReqSchema
    }
  }, async req => {
    return assignTag({
      tagsToPostsRepo: fastify.repos.tagsToPostsRepo,
      tagsRepo: fastify.repos.tagsRepo,
      postId: req.params.postId,
      tagId: req.body.tagId
    });
  });
};

export default routes;
