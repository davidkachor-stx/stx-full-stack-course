import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { unassignTag } from 'src/controllers/posts/unassign-tag';
import { createPostHook } from 'src/api/hooks/post.hook';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.delete('/', {
    preHandler: [createPostHook({ fastify, availableForAdmin: true })],
    schema: {
      response: {
        200: z.boolean()
      },
      params: z.object({
        postId: z.string().uuid(),
        tagId: z.string().uuid()
      })
    }
  }, async req => {
    return unassignTag({
      tagsToPostsRepo: fastify.repos.tagsToPostsRepo,
      postId: req.params.postId,
      tagId: req.params.tagId
    });
  });
};

export default routes;
