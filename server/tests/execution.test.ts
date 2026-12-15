import assert from 'node:assert/strict';

import {
  test,
  before,
  after,
} from 'node:test';

import { eq } from 'drizzle-orm';

import { buildApp } from '../src/app';
import { db, closeDatabase } from '../src/db';
import { experiments } from '../src/db/schema';

import {
  prepareSimulation,
} from '../src/validation/execution';

import {
  runSimulation,
} from '../../src/lib/simulationEngine';

const app = buildApp(false);
let workspaceCookie: string;
const ids: string[] = [];

const config = {
  species: [
    { name: 'Gray Wolf', population: 30 },
    { name: 'Elk', population: 8000 },
  ],
  climate: {
    scenario: 'current',
    baseTemp: 6,
    tempChangePerYear: 0.02,
    precipitationChange: 1,
    extremeEventFrequency: 2,
  },
  years: 10,
  monteCarloRuns: 20,
  seed: 42,
  location: 'Yellowstone, USA',
  useGeneticOptimization: false,
};

before(async () => {
  await app.ready();

  const session = await app.inject({
    method: 'GET',
    url: '/api/v1/experiments',
  });

  assert.equal(session.statusCode, 200);

  const cookie = session.cookies.find(
    item => item.name.endsWith('rewilding_workspace'),
  );

  assert.ok(cookie);
  workspaceCookie = `${cookie.name}=${cookie.value}`;
});

after(async () => {
  try {
    await app.close();

    for (const id of ids) {
      await db.delete(experiments)
        .where(eq(experiments.id, id));
    }
  } finally {
    await closeDatabase();
  }
});

async function create(
  configuration: unknown = config,
  kind: 'simulation' | 'research' = 'simulation',
) {
  const response = await app.inject({
    headers: { cookie: workspaceCookie },
    method: 'POST',
    url: '/api/v1/experiments',
    payload: {
      name: 'Scientific execution test',
      kind,
      configuration,
    },
  });

  assert.equal(response.statusCode, 201);

  const id: string = response.json().id;
  ids.push(id);

  return id;
}

async function start(id: string) {
  return app.inject({
    headers: { cookie: workspaceCookie },
    method: 'POST',
    url: `/api/v1/experiments/${id}/run`,
  });
}

async function read(id: string) {
  const response = await app.inject({
    headers: { cookie: workspaceCookie },
    method: 'GET',
    url: `/api/v1/experiments/${id}`,
  });

  assert.equal(response.statusCode, 200);

  return response.json();
}

async function waitForTerminal(id: string) {
  const deadline = Date.now() + 30_000;

  while (Date.now() < deadline) {
    const experiment = await read(id);

    if ([
      'completed',
      'failed',
      'cancelled',
    ].includes(experiment.status)) {
      return experiment;
    }

    await new Promise(resolve => setTimeout(resolve, 100));
  }

  throw new Error('Timed out waiting for experiment.');
}

test('executes and persists scientific results', async () => {
  const id = await create();

  const response = await start(id);

  assert.equal(response.statusCode, 202);

  const experiment = await waitForTerminal(id);

  assert.equal(
    experiment.status,
    'completed',
    experiment.errorMessage,
  );

  assert.equal(experiment.result.seed, 42);
  assert.equal(experiment.result.steps.length, 11);

  assert.ok(experiment.startedAt);
  assert.ok(experiment.completedAt);
  assert.ok(experiment.provenance.resolvedAgents);

  const [stored] = await db.select()
    .from(experiments)
    .where(eq(experiments.id, id));

  assert.equal(stored.status, 'completed');
  assert.deepEqual(stored.result, experiment.result);
});

test('worker result matches the original engine', async () => {
  const id = await create();

  assert.equal((await start(id)).statusCode, 202);

  const experiment = await waitForTerminal(id);

  assert.equal(
    experiment.status,
    'completed',
    experiment.errorMessage,
  );

  const prepared = prepareSimulation(config);

  const expected = runSimulation(
    prepared.agents,
    prepared.config.climate,
    prepared.config.years,
    prepared.config.monteCarloRuns,
    prepared.config.seed,
  );

  assert.deepEqual(
    experiment.result,
    JSON.parse(JSON.stringify(expected)),
  );
});

test('rejects invalid scientific configuration', async () => {
  const id = await create({
    ...config,
    years: -1,
  });

  assert.equal((await start(id)).statusCode, 400);
  assert.equal((await read(id)).status, 'draft');
});

test('rejects unknown species', async () => {
  const id = await create({
    ...config,
    species: [
      { name: 'Unknown species', population: 100 },
    ],
  });

  assert.equal((await start(id)).statusCode, 400);
});

test('rejects duplicate execution requests', async () => {
  const id = await create();

  assert.equal((await start(id)).statusCode, 202);
  assert.equal((await start(id)).statusCode, 409);

  await waitForTerminal(id);
});

test('executes the Yellowstone research protocol', async () => {
  const id = await create(
    { protocol: 'yellowstone-calibration-v1' },
    'research',
  );

  assert.equal((await start(id)).statusCode, 202);

  const experiment = await waitForTerminal(id);

  assert.equal(
    experiment.status,
    'completed',
    experiment.errorMessage,
  );

  assert.equal(
    experiment.result.calibration.candidatesEvaluated,
    121,
  );

  assert.equal(
    experiment.result.sensitivity.experiments.length,
    10,
  );

  assert.equal(
    experiment.provenance.independentlyValidated,
    false,
  );
});

test('cancels an accepted experiment', async () => {
  const id = await create({
    ...config,
    years: 500,
    monteCarloRuns: 1000,
  });

  assert.equal((await start(id)).statusCode, 202);

  const response = await app.inject({
    headers: { cookie: workspaceCookie },
    method: 'POST',
    url: `/api/v1/experiments/${id}/cancel`,
  });

  assert.equal(response.statusCode, 200);

  const experiment = await waitForTerminal(id);

  assert.equal(experiment.status, 'cancelled');
  assert.equal(experiment.result, null);

  await new Promise(resolve => setTimeout(resolve, 250));

  assert.equal((await read(id)).status, 'cancelled');
});

test('rejects cancellation of a draft', async () => {
  const id = await create();

  const response = await app.inject({
    headers: { cookie: workspaceCookie },
    method: 'POST',
    url: `/api/v1/experiments/${id}/cancel`,
  });

  assert.equal(response.statusCode, 409);
});

test('rejects unsupported research protocols', async () => {
  const id = await create(
    { protocol: 'unsupported' },
    'research',
  );

  assert.equal((await start(id)).statusCode, 400);
});
