import { getWorkspace } from '../workspace/session';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

import {
  JobManager,
  JobError,
} from '../jobs/jobManager';

const idSchema = z.object({
  id: z.uuid(),
});

export async function executionRoutes(
  app: FastifyInstance,
  options: { jobs: JobManager },
) {
  const { jobs } = options;

  app.post('/experiments/:id/run', {
    config: {
      rateLimit: {
        max: 10,
        timeWindow: '1 minute',
      },
    },
  }, async (request, reply) => {

    const workspaceHash = getWorkspace(request, reply);

    const parsed = idSchema.safeParse(request.params);

    if (!parsed.success) {
      return reply.code(400).send({
        error: 'INVALID_EXPERIMENT_ID',
      });
    }

    try {
      const experiment = await jobs.enqueue(parsed.data.id, workspaceHash);

      return reply.code(202).send(experiment);
    } catch (error) {
      if (error instanceof JobError) {
        return reply.code(error.statusCode).send({
          error: 'EXECUTION_REJECTED',
          message: error.message,
        });
      }

      throw error;
    }
  });

  app.post('/experiments/:id/cancel', async (request, reply) => {

    const workspaceHash = getWorkspace(request, reply);

    const parsed = idSchema.safeParse(request.params);

    if (!parsed.success) {
      return reply.code(400).send({
        error: 'INVALID_EXPERIMENT_ID',
      });
    }

    try {
      return await jobs.cancel(parsed.data.id, workspaceHash);
    } catch (error) {
      if (error instanceof JobError) {
        return reply.code(error.statusCode).send({
          error: 'CANCELLATION_REJECTED',
          message: error.message,
        });
      }

      throw error;
    }
  });
}
