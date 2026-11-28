import type { Context, MiddlewareHandler } from 'hono';
import { createMiddleware } from 'hono/factory';
import { publicOrigin } from '../config';
import type { AppEnv } from '../env';
import { sessionUser } from './session';

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Whether a change comes from the site itself. The cookie is the website's
 * credential; this stops another site from acting with it.
 */
function sameOrigin(c: Context<AppEnv>): boolean {
  return c.req.header('Origin') === publicOrigin(c.get('config'), c.req.url);
}

/**
 * Authenticates every request under /api/v1/ by the session cookie. Anything
 * else is answered 401 before the route runs, and a change must come from the
 * site's own origin.
 */
export const requireAuth: MiddlewareHandler<AppEnv> = createMiddleware<AppEnv>(async (c, next) => {
  const user = await sessionUser(c);
  if (!user) return c.json({ error: 'unauthorized' }, 401);
  if (UNSAFE_METHODS.has(c.req.method) && !sameOrigin(c)) {
    return c.json({ error: 'forbidden_origin' }, 403);
  }
  c.set('user', user);
  await next();
});

/** Refuses a change from another origin; for routes outside /api/v1/, such as signing out. */
export const requireSameOrigin: MiddlewareHandler<AppEnv> = createMiddleware<AppEnv>(
  async (c, next) => {
    if (UNSAFE_METHODS.has(c.req.method) && !sameOrigin(c)) {
      return c.json({ error: 'forbidden_origin' }, 403);
    }
    await next();
  },
);
