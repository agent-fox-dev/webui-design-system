import { Hono } from 'hono';
import { createApi } from './api';
import { authRoutes } from './auth/routes';
import type { Config } from './config';
import type { AppEnv } from './env';
import { servePages, type Assets } from './pages';

/** What an entry point (worker.ts, node.ts) gives the application. */
export interface Platform {
  /** The deployment's settings for a request; `env` is what the platform passed to fetch. */
  config: (env: unknown) => Config;
  /** Serves the website's built files. */
  assets: Assets;
}

/**
 * The whole application, the same on every platform: /healthz, signing in and
 * out under /auth/, the JSON API under /api/v1/, and the website for every
 * other path.
 */
export function createApp(platform: Platform): Hono<AppEnv> {
  const app = new Hono<AppEnv>();
  app.use('*', async (c, next) => {
    c.set('config', platform.config(c.env));
    await next();
  });
  app.get('/healthz', (c) => c.json({ ok: true }));
  app.route('/auth', authRoutes);
  app.route('/api/v1', createApi());
  app.all('/api/*', (c) => c.json({ error: 'not_found' }, 404));
  app.all('/auth/*', (c) => c.json({ error: 'not_found' }, 404));
  app.all('*', servePages(platform.assets));
  return app;
}
