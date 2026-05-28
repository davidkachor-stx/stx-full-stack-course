import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { GetUserInvitationsResSchema } from '../../schemas/user-invitation/GetUserInvitationsResSchema';
import { getUserInvitations } from 'src/controllers/user-invitation/get-user-invitations';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.get('/', {
    schema: {
      response: {
        200: GetUserInvitationsResSchema
      }
    }
  }, async () => {
    return getUserInvitations({
      userInvitationRepo: fastify.repos.userInvitationRepo
    });
  });
};

export default routes;
