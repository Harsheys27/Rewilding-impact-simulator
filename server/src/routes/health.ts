import type { FastifyInstance } from 'fastify';
import { checkDatabase } from '../db';

export async function healthRoutes(
  app: FastifyInstance,
) {
  app.get('/health', async () => ({
    status: 'ok',
    service: 'rewilding-api',
    timestamp: new Date().toISOString(),
  }));

  app.get('/ready', async (_request, reply) => {
    try {
      await checkDatabase();

      return {
        status: 'ready',
        database: 'connected',
      };
    } catch {
      return reply.code(503).send({
        status: 'unavailable',
        database: 'unavailable',
      });
    }
  });
}
