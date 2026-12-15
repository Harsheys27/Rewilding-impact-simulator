import rateLimit from '@fastify/rate-limit';
import helmet from '@fastify/helmet';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';

import { healthRoutes } from './routes/health';
import { experimentRoutes } from './routes/experiments';

import { JobManager } from './jobs/jobManager';
import { executionRoutes } from './routes/execution';

export function buildApp(logger = true, recoverJobs = false) {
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

  app.register(helmet);
  app.register(cookie);

  app.register(rateLimit, {
    max: 300,
    timeWindow: '1 minute',
  });

  app.addHook('onRequest', async (request, reply) => {
    const origin = request.headers.origin;

    const allowedOrigins = new Set([
      'http://localhost:8080',
      'http://127.0.0.1:8080',
      'http://localhost:3001',
      'http://127.0.0.1:3001',
    ]);

    if (
      !['GET', 'HEAD', 'OPTIONS'].includes(request.method) &&
      origin &&
      !allowedOrigins.has(origin)
    ) {
      return reply.code(403).send({
        error: 'ORIGIN_NOT_ALLOWED',
      });
    }
  });

  app.register(healthRoutes);

  app.register(experimentRoutes, {
    prefix: '/api/v1',
  });

  const jobs = new JobManager();

  app.addHook('onReady', async () => {
    if (recoverJobs) {
      await jobs.recover();
    }
  });

  app.addHook('onClose', async () => {
    await jobs.close();
  });

  app.register(executionRoutes, {
    prefix: '/api/v1',
    jobs,
  });

  return app;
}
