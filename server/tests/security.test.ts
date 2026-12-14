import assert from 'node:assert/strict';
import { test, after } from 'node:test';

import { buildApp } from '../src/app';
import { closeDatabase } from '../src/db';

const app = buildApp(false);

after(async () => {
  await app.close();
  await closeDatabase();
});

test('rejects untrusted cross-origin writes', async () => {
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/experiments',
    headers: {
      origin: 'https://untrusted.example',
    },
    payload: {
      name: 'Blocked request',
      kind: 'simulation',
      configuration: {},
    },
  });

  assert.equal(response.statusCode, 403);
});

test('allows trusted local origin through origin guard', async () => {
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/experiments',
    headers: {
      origin: 'http://localhost:8080',
    },
    payload: {},
  });

  assert.equal(response.statusCode, 400);
});

test('returns security headers', async () => {
  const response = await app.inject({
    method: 'GET',
    url: '/health',
  });

  assert.equal(response.statusCode, 200);

  assert.equal(
    response.headers['x-content-type-options'],
    'nosniff',
  );
});

test('rejects oversized request bodies', async () => {
  const response = await app.inject({
    method: 'POST',
    url: '/api/v1/experiments',
    payload: {
      name: 'Oversized',
      kind: 'simulation',
      configuration: {
        data: 'x'.repeat(300 * 1024),
      },
    },
  });

  assert.equal(response.statusCode, 413);
});

test('enforces request rate limits', async () => {
  let limited = false;

  for (let i = 0; i < 305; i++) {
    const response = await app.inject({
      method: 'GET',
      url: '/health',
      remoteAddress: '192.0.2.10',
    });

    if (response.statusCode === 429) {
      limited = true;
      break;
    }

    assert.equal(response.statusCode, 200);
  }

  assert.equal(limited, true);
});
