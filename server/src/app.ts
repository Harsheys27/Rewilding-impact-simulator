import Fastify from 'fastify';

import { healthRoutes } from './routes/health';
import { experimentRoutes } from './routes/experiments';

export function buildApp(logger = true) {
  const app = Fastify({
    logger,
    bodyLimit: 256 * 1024,
    requestTimeout: 15000,
    connectionTimeout: 10000,
    trustProxy: false,
  });

  app.setErrorHandler((error, request, reply) => {
    const status =
      typeof error === 'object' &&
      error !== null &&
      'statusCode' in error &&
      typeof error.statusCode === 'number' &&
      Number.isInteger(error.statusCode)
        ? error.statusCode
        : 500;

    if (status >= 400 && status < 500) {
      return reply.code(status).send({
        error: 'REQUEST_ERROR',
        message: 'The request could not be processed.',
      });
    }

    request.log.error(error);

    return reply.code(500).send({
      error: 'INTERNAL_SERVER_ERROR',
    });
  });

  app.register(healthRoutes);

  app.register(experimentRoutes, {
    prefix: '/api/v1',
  });

  return app;
}
