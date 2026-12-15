import { Worker } from 'node:worker_threads';

import {
  and,
  eq,
  inArray,
  asc,
} from 'drizzle-orm';

import { db } from '../db';
import { experiments } from '../db/schema';

import {
  validateExecution,
} from '../validation/execution';

import {
  getExperiment,
} from '../services/experimentService';

const MAX_QUEUE = 20;
const TIMEOUT_MS = 120_000;

export class JobError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
  }
}

type WorkerOutput =
  | {
      type: 'success';
      result: Record<string, unknown>;
      provenance: Record<string, unknown>;
    }
  | {
      type: 'error';
      message: string;
    };

export class JobManager {
  private active: {
    id: string;
    worker: Worker;
  } | null = null;

  private processing = false;
  private wakeRequested = false;
  private stopped = false;

  private submissionLock: Promise<void> =
    Promise.resolve();

  async recover() {
    await db.update(experiments)
      .set({
        status: 'failed',
        errorMessage: 'Execution interrupted by server restart.',
        completedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(
        inArray(experiments.status, ['running', 'queued']),
      );
  }

  async enqueue(id: string, workspaceHash: string) {
    const previous = this.submissionLock;

    let release!: () => void;

    this.submissionLock = new Promise<void>(resolve => {
      release = resolve;
    });

    await previous;

    try {
      if (this.stopped) {
        throw new JobError(503, 'Execution service unavailable.');
      }

      const experiment = await getExperiment(id, workspaceHash);

      if (!experiment) {
        throw new JobError(404, 'Experiment not found.');
      }

      if (experiment.status !== 'draft') {
        throw new JobError(409, 'Only draft experiments can run.');
      }

      try {
        validateExecution(
          experiment.kind,
          experiment.configuration,
        );
      } catch (error) {
        throw new JobError(
          400,
          error instanceof Error
            ? error.message
            : 'Invalid scientific configuration.',
        );
      }

      const queued = await db.select({
        id: experiments.id,
      })
        .from(experiments)
        .where(eq(experiments.status, 'queued'))
        .limit(MAX_QUEUE);

      if (queued.length >= MAX_QUEUE) {
        throw new JobError(429, 'Execution queue is full.');
      }

      const [updated] = await db.update(experiments)
        .set({
          status: 'queued',
          updatedAt: new Date(),
        })
        .where(and(
          eq(experiments.id, id),
          eq(experiments.workspaceHash, workspaceHash),
          eq(experiments.status, 'draft'),
        ))
        .returning();

      if (!updated) {
        throw new JobError(409, 'Experiment status changed.');
      }

      this.kick();

      return updated;
    } finally {
      release();
    }
  }

  private kick() {
    this.wakeRequested = true;

    if (this.processing || this.stopped) return;

    void this.drain().catch(error => {
      console.error('Job manager error:', error);
    });
  }

  private async drain() {
    if (this.processing || this.stopped) return;

    this.processing = true;

    try {
      while (!this.stopped) {
        this.wakeRequested = false;

        const [next] = await db.select()
          .from(experiments)
          .where(eq(experiments.status, 'queued'))
          .orderBy(asc(experiments.updatedAt))
          .limit(1);

        if (!next) break;

        const [claimed] = await db.update(experiments)
          .set({
            status: 'running',
            startedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(and(
            eq(experiments.id, next.id),
            eq(experiments.status, 'queued'),
          ))
          .returning();

        if (!claimed) continue;

        await this.execute(
          claimed.id,
          claimed.kind,
          claimed.configuration,
        );
      }
    } finally {
      this.processing = false;

      if (this.wakeRequested && !this.stopped) {
        this.kick();
      }
    }
  }

  private async execute(
    id: string,
    kind: 'simulation' | 'research',
    configuration: unknown,
  ) {
    let worker: Worker | undefined;

    try {
      if (this.stopped) {
        throw new Error('Execution service shutting down.');
      }

      worker = new Worker(
        new URL('../workers/bootstrap.mjs', import.meta.url),
        {
          workerData: { kind, configuration },
          execArgv: [],
          resourceLimits: {
            maxOldGenerationSizeMb: 512,
          },
        },
      );

      this.active = { id, worker };

      const output = await new Promise<WorkerOutput>(
        (resolve, reject) => {
          const timer = setTimeout(() => {
            reject(new Error('Execution timed out.'));
          }, TIMEOUT_MS);

          worker!.once('message', message => {
            clearTimeout(timer);
            resolve(message as WorkerOutput);
          });

          worker!.once('error', error => {
            clearTimeout(timer);
            reject(error);
          });

          worker!.once('exit', code => {
            clearTimeout(timer);
            reject(new Error(
              `Worker exited before completion (${code}).`,
            ));
          });
        },
      );

      if (output.type !== 'success') {
        throw new Error(output.message);
      }

      await db.update(experiments)
        .set({
          status: 'completed',
          result: output.result,
          provenance: output.provenance,
          completedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(and(
          eq(experiments.id, id),
          eq(experiments.status, 'running'),
        ));
    } catch (error) {
      await db.update(experiments)
        .set({
          status: 'failed',
          errorMessage: (
            error instanceof Error
              ? error.message
              : 'Execution failed.'
          ).slice(0, 1000),
          completedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(and(
          eq(experiments.id, id),
          eq(experiments.status, 'running'),
        ));
    } finally {
      if (worker) {
        await worker.terminate();
      }

      if (this.active?.id === id) {
        this.active = null;
      }
    }
  }

  async cancel(id: string, workspaceHash: string) {
    const [updated] = await db.update(experiments)
      .set({
        status: 'cancelled',
        completedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(and(
        eq(experiments.id, id),
        eq(experiments.workspaceHash, workspaceHash),
        inArray(experiments.status, ['queued', 'running']),
      ))
      .returning();

    if (!updated) {
      const existing = await getExperiment(id, workspaceHash);

      throw new JobError(
        existing ? 409 : 404,
        existing
          ? 'Experiment cannot be cancelled.'
          : 'Experiment not found.',
      );
    }

    if (this.active?.id === id) {
      await this.active.worker.terminate();
    }

    return updated;
  }

  async close() {
    this.stopped = true;

    await this.submissionLock;

    if (this.active) {
      await this.active.worker.terminate();
    }

    while (this.processing) {
      await new Promise(resolve => setTimeout(resolve, 25));
    }
  }
}
