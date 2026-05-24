import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { GetUserPaginatedListResSchema } from '../../schemas/user-profile/GetUserPaginatedListResSchema';
import { z } from 'zod';
import { getUserProfilesPaginated } from 'src/controllers/user-profile/get-user-profiles-paginated';
import { UserProfileSortParamsSchema } from 'src/types/user-profile/UserProfile';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.get('/', {
    schema: {
      response: {
        200: GetUserPaginatedListResSchema
      },
      querystring: z.object({
        page: z.coerce.number().int().positive().default(1),
        pageSize: z.coerce.number().int().positive().max(100).default(10),
        search: z.string().optional(),
        orderBy: UserProfileSortParamsSchema.optional()
      })
    }
  }, async req => {
    const result = await getUserProfilesPaginated({
      userProfileRepo: fastify.repos.userProfileRepo,
      page: req.query.page,
      pageSize: req.query.pageSize,
      search: req.query.search,
      orderBy: req.query.orderBy
    });
    return result;
  });
};

export default routes;