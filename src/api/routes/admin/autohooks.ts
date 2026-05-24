import { FastifyPluginAsync } from 'fastify';
import { checkAdminHook } from 'src/api/hooks/check-admin.hook';

const hooks: FastifyPluginAsync = async function (fastify) {
  fastify.addHook('preHandler', checkAdminHook);
};

export default hooks;