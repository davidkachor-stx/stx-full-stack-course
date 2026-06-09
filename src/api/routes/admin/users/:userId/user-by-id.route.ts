import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { GetUserProfileResSchema } from 'src/api/routes/schemas/user-profile/GetUserProfileResSchema';
import { deactivateUserProfile } from 'src/controllers/user-profile/deactivate-user-profile';
import { deleteUserProfile } from 'src/controllers/user-profile/delete-user-profile';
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
      authService: fastify.authService
    });
  });

  fastify.delete('/', {
    schema: {
      params: z.object({
        userId: z.string().uuid()
      }),
      response: {
        200: GetUserProfileResSchema
      }
    }
  }, async req => {
    return deleteUserProfile({
      userID: req.params.userId,
      currentUserID: req.user!.id,
      userProfileRepo: fastify.repos.userProfileRepo,
      postsRepo: fastify.repos.postsRepo,
      postCommentsRepo: fastify.repos.postCommentsRepo,
      transactionManager: fastify.transactionManager,
      authService: fastify.authService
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
      authService: fastify.authService
    });
  });
};

export default routes;