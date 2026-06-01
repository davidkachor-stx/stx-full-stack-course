import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { GetTagResSchema } from '../../schemas/tags/GetTagResSchema';
import { GetTagsResSchema } from '../../schemas/tags/GetTagsResSchema';
import { CreateTagReqSchema } from '../../schemas/tags/CreateTagReqSchema';
import { getTags } from 'src/controllers/tag/get-tags';
import { createTag } from 'src/controllers/tag/create-tag';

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

  fastify.post('/', {
    schema: {
      response: {
        200: GetTagResSchema
      },
      body: CreateTagReqSchema
    }
  }, async req => {
    return createTag({
      tagsRepo: fastify.repos.tagsRepo,
      data: req.body
    });
  });
};

export default routes;
