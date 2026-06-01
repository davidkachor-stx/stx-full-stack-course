import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { GetTagsResSchema } from '../schemas/tags/GetTagsResSchema';
import { getTags } from 'src/controllers/tag/get-tags';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.get('/', {
    schema: {
      response: {
        200: GetTagsResSchema
      }
    }
  }, async () => {
    return getTags({
      tagsRepo: fastify.repos.tagsRepo
    });
  });
};

export default routes;
