import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import {
  test,
  before,
  after,
} from 'node:test';

import { eq } from 'drizzle-orm';

import { buildApp } from '../src/app';
import { db, closeDatabase } from '../src/db';
import { experiments } from '../src/db/schema';

const app = buildApp(false);
const createdIds: string[] = [];

before(async () => {
  await app.ready();
});

after(async () => {
  try {
    for (const id of createdIds) {
      await db.delete(experiments)
        .where(eq(experiments.id, id));
    }
  } finally {
    await app.close();
    await closeDatabase();
  }
});

test('health endpoint responds', async () => {
  const response = await app.inject({
    method: 'GET',
    url: '/health',
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.json().status, 'ok');
});

test('database readiness responds', async () => {
  const response = await app.inject({
    method: 'GET',
    url: '/ready',
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.json().database, 'connected');
});

test('creates and retrieves a persisted experiment', async () => {
  const configuration = {
    seed: 42,
    years: 30,
    monteCarloRuns: 100,
  };

  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/experiments',
    payload: {
      name: 'Integration test experiment',
      kind: 'simulation',
      configuration,
    },
  });

  assert.equal(response.statusCode, 201);

  const created = response.json();
  createdIds.push(created.id);

  assert.equal(created.status, 'draft');
  assert.equal(created.result, null);
  assert.deepEqual(created.configuration, configuration);

  const [stored] = await db.select()
    .from(experiments)
    .where(eq(experiments.id, created.id));

  assert.ok(stored);
  assert.equal(stored.name, created.name);

  const fetched = await app.inject({
    method: 'GET',
    url: `/api/v1/experiments/${created.id}`,
  });

  assert.equal(fetched.statusCode, 200);
  assert.deepEqual(fetched.json(), created);
});

test('lists experiments with pagination', async () => {
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/experiments?limit=5&offset=0',
  });

  assert.equal(response.statusCode, 200);
  assert.ok(Array.isArray(response.json().items));
  assert.ok(response.json().items.length <= 5);
});

test('rejects invalid experiment names', async () => {
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/experiments',
    payload: {
      name: '   ',
      kind: 'simulation',
      configuration: {},
    },
  });

  assert.equal(response.statusCode, 400);
});

test('rejects unsupported experiment types', async () => {
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/experiments',
    payload: {
      name: 'Invalid',
      kind: 'unsupported',
      configuration: {},
    },
  });

  assert.equal(response.statusCode, 400);
});

test('rejects client-supplied results', async () => {
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/experiments',
    payload: {
      name: 'Invalid',
      kind: 'simulation',
      configuration: {},
      result: { accuracy: 100 },
    },
  });

  assert.equal(response.statusCode, 400);
});

test('rejects invalid UUIDs', async () => {
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/experiments/not-a-uuid',
  });

  assert.equal(response.statusCode, 400);
});

test('returns 404 for missing experiments', async () => {
  const response = await app.inject({
    method: 'GET',
    url: `/api/v1/experiments/${randomUUID()}`,
  });

  assert.equal(response.statusCode, 404);
});

test('rejects excessive pagination limits', async () => {
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/experiments?limit=1000',
  });

  assert.equal(response.statusCode, 400);
});
