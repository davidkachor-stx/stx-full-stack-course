import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { GetTagResSchema } from '../../../schemas/tags/GetTagResSchema';
import { UpdateTagReqSchema } from '../../../schemas/tags/UpdateTagReqSchema';
import { getTagById } from 'src/controllers/tag/get-tag-by-id';
import { updateTagById } from 'src/controllers/tag/update-tag-by-id';
import { deleteTagById } from 'src/controllers/tag/delete-tag-by-id';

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

  fastify.patch('/', {
    schema: {
      params: z.object({
        tagId: z.string().uuid()
      }),
      response: {
        200: GetTagResSchema
      },
      body: UpdateTagReqSchema
    }
  }, async req => {
    return updateTagById({
      tagsRepo: fastify.repos.tagsRepo,
      tagId: req.params.tagId,
      data: req.body
    });
  });

  fastify.delete('/', {
    schema: {
      params: z.object({
        tagId: z.string().uuid()
      }),
      response: {
        200: z.boolean()
      }
    }
  }, async req => {
    return deleteTagById({
      tagsRepo: fastify.repos.tagsRepo,
      tagId: req.params.tagId
    });
  });
};

export default routes;
