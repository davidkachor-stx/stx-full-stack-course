import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { GetUserProfileResSchema } from 'src/api/routes/schemas/user-profile/GetUserProfileResSchema';
import { deactivateUserProfile } from 'src/controllers/user-profile/deactivate-user-profile';
import { reactivateUserProfile } from 'src/controllers/user-profile/reactivate-user-profile';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.post('/deactivate', {
    schema: {
      params: z.object({
        userId: z.string().uuid()
      }),
      response: {
        200: GetUserProfileResSchema
      }
    }
  }, async req => {
    return deactivateUserProfile({
      userID: req.params.userId,
      currentUserID: req.user!.id,
      userProfileRepo: fastify.repos.userProfileRepo,
      supabaseClient: fastify.supabaseClient
    });
  });

  fastify.post('/reactivate', {
    schema: {
      params: z.object({
        userId: z.string().uuid()
      }),
      response: {
        200: GetUserProfileResSchema
      }
    }
  }, async req => {
    return reactivateUserProfile({
      userID: req.params.userId,
      currentUserID: req.user!.id,
      userProfileRepo: fastify.repos.userProfileRepo,
      supabaseClient: fastify.supabaseClient
    });
  });
};

export default routes;