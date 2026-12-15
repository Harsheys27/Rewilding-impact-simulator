import { and, desc, eq } from 'drizzle-orm';
import { db } from '../db';
import { experiments } from '../db/schema';

export interface CreateExperimentInput {
  name: string;
  kind: 'simulation' | 'research';
  configuration: Record<string, unknown>;
}

// Version identifier for the current experimental engine.
// Update whenever scientific behavior changes.
export const ENGINE_VERSION = 'v2-experimental-0.1.0';

export async function createExperiment(
  input: CreateExperimentInput,
  workspaceHash: string,
) {
  const [experiment] = await db
    .insert(experiments)
    .values({
      workspaceHash,
      name: input.name,
      kind: input.kind,
      configuration: input.configuration,
      status: 'draft',
      engineVersion: ENGINE_VERSION,
    })
    .returning();

  return experiment;
}

export async function listExperiments(
  workspaceHash: string,
  limit = 20,
  offset = 0,
) {
  return db
    .select({
      id: experiments.id,
      name: experiments.name,
      kind: experiments.kind,
      status: experiments.status,
      engineVersion: experiments.engineVersion,
      createdAt: experiments.createdAt,
      updatedAt: experiments.updatedAt,
    })
    .from(experiments)
    .where(eq(experiments.workspaceHash, workspaceHash))
    .orderBy(
      desc(experiments.createdAt),
      desc(experiments.id),
    )
    .limit(limit)
    .offset(offset);
}

export async function getExperiment(id: string, workspaceHash: string) {
  const [experiment] = await db
    .select()
    .from(experiments)
    .where(and(
      eq(experiments.id, id),
      eq(experiments.workspaceHash, workspaceHash),
    ))
    .limit(1);

  return experiment ?? null;
}
