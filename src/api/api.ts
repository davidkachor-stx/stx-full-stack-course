 
import 'src/services/env/env.service';
import fastify from 'fastify';
import autoload from '@fastify/autoload';
import path from 'path';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import { getUUIDService } from 'src/services/uuid/uuid.service';
import { errorHandler } from 'src/errors/error.handler';
import crypto from 'crypto';
import { getRepos } from 'src/repos';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import autoTagging from './plugins/auto-tagging.plugin';
import requestId from './plugins/request-id.plugin';
import responseTime from './plugins/response-time.plugin';
import healthCheck from './plugins/health-check.plugin';
import routePrinter from './plugins/route-printer.plugin';
import { setupSwagger } from './plugins/swagger.plugin';
import { getLoggerOptions } from './plugins/logger.plugin';
import { getDb, dbHealthCheck, getTransactionManager } from 'src/services/drizzle/drizzle.service';
import { getAuthService } from 'src/services/supabase/supabase.service';
import { getEmailService } from 'src/services/resend/resend.service';
import { getSignatureService } from 'src/services/signature/signature.service';
import { createRedisClient } from 'src/services/redis/redis.service';
import { getRealtimePublisher } from 'src/services/realtime/realtime.service';

async function run() {
  const server = fastify({
    // get from reverse proxy
    // or using genReqId
    genReqId: () => crypto.randomUUID(),
    // if reverse proxy has x-request-id use if for request id
    requestIdHeader: 'x-request-id',
    trustProxy: true,
    logger: getLoggerOptions(),
    exposeHeadRoutes: false
  });

  // global node js error handlers
  process.on('uncaughtException', (err) => {
    server.log.error(err);
    process.exit(1);
  });
  process.on('unhandledRejection', (err) => {
    server.log.error(err);
    process.exit(1);
  });

  server.register(helmet);
  server.register(cors);

  // TODO check why in docker build it fails without "!"
  if (['local', 'staging'].includes(process.env.NODE_ENV!)) {
    await setupSwagger(server, process.env.SWAGGER_USER, process.env.SWAGGER_PWD);
  }

  // set error handler
  server.setErrorHandler(errorHandler);

  // set not found handler
  server.setNotFoundHandler((_1, r) => {
    return r.status(404).send(404);
  });

  // set zod req/res validator and serializer
  server.setValidatorCompiler(validatorCompiler);
  server.setSerializerCompiler(serializerCompiler);

  // load context
  server.decorate('uuid', getUUIDService());
  // server.decorate(
  //   'identityService',
  //   getAWSCognitoService(process.env.AWS_REGION)
  // );
  server.decorate('authService', getAuthService());
  server.decorate('emailService', getEmailService());
  server.decorate('signatureService', getSignatureService());
  // Entity-agnostic Redis publisher for real-time events. Fails fast (no
  // offline queue) so a Redis outage degrades gracefully to "no realtime"
  // instead of hanging mutations — see getRealtimePublisher.
  const realtimeRedis = createRedisClient(undefined, {
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1
  });
  realtimeRedis.on('error', err => server.log.error(err, 'Realtime Redis error'));
  server.decorate('realtime', getRealtimePublisher(realtimeRedis, server.log));
  server.decorate(
    'db',
    getDb({
      url: process.env.DATABASE_URL || '',
      logsEnabled: process.env.NODE_ENV == 'local'
    })
  );
  server.decorate('repos', getRepos(server.db));
  server.decorate('transactionManager', getTransactionManager(server.db));

  server.register(autoTagging);

  // load plugins
  server.register(responseTime);
  server.register(healthCheck, {
    healthChecksPromises: [
      () => dbHealthCheck(server.db)
    ],
    path: '/api/health'
  });
  server.register(requestId);
  server.register(routePrinter, {
    skip: ['/api/documentation'],
    logLevel: 'silent'
  });

  // load routes
  server.register(autoload, {
    dir: path.join(__dirname, 'routes'),
    ignoreFilter: 'schemas',
    options: {
      prefix: '/api'
    },
    autoHooks: true,
    cascadeHooks: true,
    routeParams: true
  });
  await server.ready();
  await server.listen({
    port: parseInt(process.env.PORT || ''),
    host: process.env.HOST || ''
  });
}

run();