import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { GetUserInvitationResSchema, GetUserInvitationsResSchema } from '../../schemas/user-invitation/GetUserInvitationsResSchema';
import { getUserInvitations } from 'src/controllers/user-invitation/get-user-invitations';
import { SendUserInvitationReqSchema } from '../../schemas/user-invitation/SendUserInvitationReqSchema';
import { inviteUserProfile } from 'src/controllers/user-profile/invite-user-profile';
import { HttpError } from 'src/errors/HttpError';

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

  fastify.post('/send', {
    schema: {
      response: {
        200: GetUserInvitationResSchema
      },
      body: SendUserInvitationReqSchema
    }
  }, async req => {
    const origin = req.headers.origin;

    if (!origin) {
      throw new HttpError(400, 'Origin header is required');
    }

    return inviteUserProfile({
      origin,
      email: req.body.email,
      userInvitationRepo: fastify.repos.userInvitationRepo,
      userProfileRepo: fastify.repos.userProfileRepo,
      emailService: fastify.emailService,
      signatureService: fastify.signatureService
    });
  });
};

export default routes;
