import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { eq } from 'drizzle-orm';

import { buildApp } from '../src/app';
import { db, closeDatabase } from '../src/db';
import { experiments } from '../src/db/schema';

const app = buildApp(false);

let cookie: string;
let id: string;

before(async () => {
  await app.ready();

  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/experiments',
    payload: {
      name: 'Anonymous workspace test',
      kind: 'simulation',
      configuration: {},
    },
  });

  assert.equal(response.statusCode, 201);

  id = response.json().id;

  const session = response.cookies.find(
    item => item.name.endsWith('rewilding_workspace'),
  );

  assert.ok(session);
  assert.equal(session.httpOnly, true);

  cookie = `${session.name}=${session.value}`;
});

after(async () => {
  try {
    await app.close();

    if (id) {
      await db.delete(experiments)
        .where(eq(experiments.id, id));
    }
  } finally {
    await closeDatabase();
  }
});

test('anonymous owner can retrieve experiment', async () => {
  const response = await app.inject({
    method: 'GET',
    url: `/api/v1/experiments/${id}`,
    headers: { cookie },
  });

  assert.equal(response.statusCode, 200);
});

test('another browser cannot retrieve experiment', async () => {
  const response = await app.inject({
    method: 'GET',
    url: `/api/v1/experiments/${id}`,
  });

  assert.equal(response.statusCode, 404);
});

test('another browser cannot execute experiment', async () => {
  const response = await app.inject({
    method: 'POST',
    url: `/api/v1/experiments/${id}/run`,
  });

  assert.equal(response.statusCode, 404);
});

test('another browser cannot cancel experiment', async () => {
  const response = await app.inject({
    method: 'POST',
    url: `/api/v1/experiments/${id}/cancel`,
  });

  assert.equal(response.statusCode, 404);
});

test('another browser receives an empty archive', async () => {
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/experiments',
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json().items, []);
});

test('owner receives their own archive', async () => {
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1/experiments',
    headers: { cookie },
  });

  assert.equal(response.statusCode, 200);

  assert.ok(
    response.json().items.some(
      (item: { id: string }) => item.id === id,
    ),
  );
});
