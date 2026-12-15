import 'dotenv/config';

import { buildApp } from './app';
import {
  checkDatabase,
  closeDatabase,
} from './db';

const app = buildApp(true, true);

app.addHook('onClose', async () => {
  await closeDatabase();
});

async function start() {
  try {
    await checkDatabase();

    const port = Number(process.env.API_PORT ?? 3001);
    const host = process.env.API_HOST ?? '127.0.0.1';

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('Invalid API_PORT.');
    }

    await app.listen({ port, host });
  } catch (error) {
    app.log.error(error);
    await app.close();
    process.exitCode = 1;
  }
}

let shuttingDown = false;

async function shutdown() {
  if (shuttingDown) return;

  shuttingDown = true;

  try {
    await app.close();
  } catch (error) {
    app.log.error(error);
    process.exitCode = 1;
  }
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

void start();
