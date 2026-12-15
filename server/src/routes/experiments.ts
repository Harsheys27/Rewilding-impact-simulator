import { getWorkspace } from '../workspace/session';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

import {
  createExperiment,
  listExperiments,
  getExperiment,
} from '../services/experimentService';

const createSchema = z.strictObject({
  name: z.string().trim().min(1).max(160),
  kind: z.enum(['simulation', 'research']),
  configuration: z.record(z.string(), z.unknown()),
});

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).max(10000).default(0),
});

const idSchema = z.object({
  id: z.uuid(),
});

export async function experimentRoutes(
  app: FastifyInstance,
) {
  app.post('/experiments', async (request, reply) => {

    const workspaceHash = getWorkspace(request, reply);

    const parsed = createSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.code(400).send({
        error: 'INVALID_INPUT',
        details: parsed.error.issues,
      });
    }

    const experiment = await createExperiment(parsed.data, workspaceHash);

    return reply.code(201).send(experiment);
  });

  app.get('/experiments', async (request, reply) => {

    const workspaceHash = getWorkspace(request, reply);

    const parsed = querySchema.safeParse(request.query);

    if (!parsed.success) {
      return reply.code(400).send({
        error: 'INVALID_QUERY',
      });
    }

    const { limit, offset } = parsed.data;
    const items = await listExperiments(workspaceHash, limit, offset);

    return {
      items,
      limit,
      offset,
    };
  });

  app.get('/experiments/:id', async (request, reply) => {

    const workspaceHash = getWorkspace(request, reply);

    const parsed = idSchema.safeParse(request.params);

    if (!parsed.success) {
      return reply.code(400).send({
        error: 'INVALID_EXPERIMENT_ID',
      });
    }

    const experiment = await getExperiment(parsed.data.id, workspaceHash);

    if (!experiment) {
      return reply.code(404).send({
        error: 'EXPERIMENT_NOT_FOUND',
      });
    }

    return experiment;
  });
}
