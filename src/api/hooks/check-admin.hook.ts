 
import { preHandlerAsyncHookHandler } from 'fastify';
import { HttpError } from 'src/errors/HttpError';

export  const checkAdminHook: preHandlerAsyncHookHandler = async function (request) {
  if (request.user?.role !== 'admin') {
    throw new HttpError(403, 'Forbidden: Admins only');
  }
};