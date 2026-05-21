import { FastifyPluginAsync } from 'fastify';
import { createAuthHook } from '../hooks/auth.hook';

const hooks: FastifyPluginAsync = async function (fastify) {
  fastify.addHook('preHandler', createAuthHook(fastify));
};

export default hooks;