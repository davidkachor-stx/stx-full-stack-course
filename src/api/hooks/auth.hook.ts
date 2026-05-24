 
import { FastifyInstance, preHandlerAsyncHookHandler } from 'fastify';
import { HttpError } from '../errors/HttpError';

const EXCEPTION_ROUTES = [
  'auth'
];

export function createAuthHook(fastify: FastifyInstance): preHandlerAsyncHookHandler {
  return async function (request) {
    if (EXCEPTION_ROUTES.some(route => request.url.startsWith(`/api/${route}`))) {
      return;
    }
    
    const token = request.headers.authorization?.replace('Bearer ', '');
    const { data: { user } } = await fastify.supabaseClient.auth.getUser(token);
    if (!user) {
      throw new HttpError(401, 'Not Authorized');
    }

    const userProfile = await fastify.repos.userProfileRepo.getUserProfileByID(user.id);

    if (!userProfile) {
      throw new HttpError(401, 'Not Authorized');
    }

    if (userProfile.status === 'inactive') {
      throw new HttpError(401, 'Account is deactivated');
    }

    request.user = userProfile;
  };
}