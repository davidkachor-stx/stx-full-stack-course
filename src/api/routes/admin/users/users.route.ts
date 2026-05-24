import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { GetUserPaginatedListResSchema } from '../../schemas/user-profile/GetUserPaginatedListResSchema';
import { z } from 'zod';
import { getUserProfilesPaginated } from 'src/controllers/user-profile/get-user-profiles-paginated';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.post('/', {
    schema: {
      response: {
        200: GetUserPaginatedListResSchema
      },
      querystring: z.object({
        page: z.number().int().positive().default(1),
        pageSize: z.number().int().positive().max(100).default(10)
      })
    }
  }, async req => {
    const result = await getUserProfilesPaginated({
      userProfileRepo: fastify.repos.userProfileRepo,
      page: req.query.page,
      pageSize: req.query.pageSize
    });
    return result;
  });
};

export default routes;