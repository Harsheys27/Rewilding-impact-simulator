import type { SimulationConfig } from './types';

export type ExperimentStatus =
  | 'draft'
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type ExperimentKind = 'simulation' | 'research';

export interface ExperimentSummary {
  id: string;
  name: string;
  kind: ExperimentKind;
  status: ExperimentStatus;
  engineVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface Experiment<T = unknown>
  extends ExperimentSummary {
  configuration: Record<string, unknown>;
  result: T | null;
  errorMessage: string | null;
  provenance: Record<string, unknown> | null;
  startedAt: string | null;
  completedAt: string | null;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function performRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`/api/v1${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.message ??
        data?.error ??
        `API request failed (${response.status}).`,
    );
  }

  if (data === null) {
    throw new Error('Invalid API response.');
  }

  return data as T;
}

let workspaceReady = false;
let initializing: Promise<unknown> | null = null;

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  if (workspaceReady) {
    return performRequest<T>(path, options);
  }

  if (initializing) {
    await initializing;
    return request<T>(path, options);
  }

  const first = performRequest<T>(path, options);

  initializing = first;

  try {
    const result = await first;
    workspaceReady = true;
    return result;
  } finally {
    initializing = null;
  }
}

export function serializeSimulation(
  config: SimulationConfig,
) {
  return {
    species: config.species.map(agent => ({
      name: agent.species.name,
      population: agent.population,
    })),
    climate: config.climate,
    years: config.years,
    monteCarloRuns: config.monteCarloRuns,
    seed: config.seed,
    location: config.location,
    useGeneticOptimization:
      config.useGeneticOptimization,
  };
}

export const experimentApi = {
  create(
    name: string,
    kind: ExperimentKind,
    configuration: Record<string, unknown>,
  ) {
    return request<Experiment>('/experiments', {
      method: 'POST',
      body: JSON.stringify({
        name,
        kind,
        configuration,
      }),
    });
  },

  run(id: string) {
    return request<Experiment>(
      `/experiments/${encodeURIComponent(id)}/run`,
      { method: 'POST' },
    );
  },

  cancel(id: string) {
    return request<Experiment>(
      `/experiments/${encodeURIComponent(id)}/cancel`,
      { method: 'POST' },
    );
  },

  get<T = unknown>(
    id: string,
    signal?: AbortSignal,
  ) {
    return request<Experiment<T>>(
      `/experiments/${encodeURIComponent(id)}`,
      { signal },
    );
  },

  list(limit = 20, offset = 0) {
    return request<{
      items: ExperimentSummary[];
      limit: number;
      offset: number;
    }>(
      `/experiments?limit=${limit}&offset=${offset}`,
    );
  },
};

export function isTerminal(status: ExperimentStatus) {
  return (
    status === 'completed' ||
    status === 'failed' ||
    status === 'cancelled'
  );
}
