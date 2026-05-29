import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { CreateUserProfileReqSchema } from '../../schemas/user-profile/CreateUserProfileReqSchema';
import { SignUpResSchema } from '../../schemas/auth/SignUpResSchema';
import { createUserProfileController } from 'src/controllers/user-profile/create-user-profile';
import { AcceptInviteReqSchema } from '../../schemas/auth/AcceptInviteReqSchema';
import { acceptInvite } from 'src/controllers/user-profile/accept-invite';

const routes: FastifyPluginAsync = async function (f) {
  const fastify = f.withTypeProvider<ZodTypeProvider>();

  fastify.post('/', {
    schema: {
      response: {
        200: SignUpResSchema
      },
      body: CreateUserProfileReqSchema
    }
  }, async req => {
    return createUserProfileController({
      authService: fastify.authService,
      userProfileRepo: fastify.repos.userProfileRepo,
      payload: req.body
    });
  });

  fastify.post('/accept-invite', {
    schema: {
      response: {
        200: SignUpResSchema
      },
      body: AcceptInviteReqSchema
    }
  }, async req => {
    return acceptInvite({
      userInvitationRepo: fastify.repos.userInvitationRepo,
      authService: fastify.authService,
      userProfileRepo: fastify.repos.userProfileRepo,
      signatureService: fastify.signatureService,
      payload: req.body
    });
  });
};

export default routes;