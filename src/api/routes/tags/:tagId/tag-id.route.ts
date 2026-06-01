import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { GetTagResSchema } from '../../schemas/tags/GetTagResSchema';
import { getTagById } from 'src/controllers/tag/get-tag-by-id';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.get('/', {
    schema: {
      params: z.object({
        tagId: z.string().uuid()
      }),
      response: {
        200: GetTagResSchema
      }
    }
  }, async req => {
    return getTagById({
      tagsRepo: fastify.repos.tagsRepo,
      tagId: req.params.tagId
    });
  });
};

export default routes;
