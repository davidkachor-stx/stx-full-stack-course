import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { GetUserProfileResSchema } from '../schemas/user-profile/GetUserProfileResSchema';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.get('/', {
    schema: {
      response: {
        200: GetUserProfileResSchema
      }
    }
  }, async req => {
    return req.user;
  });
};

export default routes;