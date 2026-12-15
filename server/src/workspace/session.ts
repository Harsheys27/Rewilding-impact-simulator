import { createHash, randomBytes } from 'node:crypto';

import type {
  FastifyRequest,
  FastifyReply,
} from 'fastify';

const production = process.env.NODE_ENV === 'production';

const COOKIE_NAME = production
  ? '__Host-rewilding_workspace'
  : 'rewilding_workspace';

export function getWorkspace(
  request: FastifyRequest,
  reply: FastifyReply,
): string {
  reply.header('Cache-Control', 'no-store');

  let token = request.cookies[COOKIE_NAME];

  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    token = randomBytes(32).toString('hex');

    reply.setCookie(COOKIE_NAME, token, {
      httpOnly: true,
      secure: production,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return createHash('sha256')
    .update(token)
    .digest('hex');
}
