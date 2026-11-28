import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '@hono/node-server';
import { createApp } from './app';
import { readConfig, sessionSecret, SESSION_SECRET_MIN } from './config';

/**
 * The standalone entry point: a Node.js server that serves the website's
 * built files and the API, as the Worker does on Cloudflare. It is what the
 * container runs (see Dockerfile). Settings come from environment variables.
 */

/** The website's built files: dist/node/client, beside this file's dist/node/server. */
const CLIENT_DIR = resolve(
  process.env.CLIENT_DIR ?? fileURLToPath(new URL('../client', import.meta.url)),
);

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

/** The file a path names inside CLIENT_DIR, or null when there is none or it points outside. */
async function findFile(path: string): Promise<string | null> {
  let decoded: string;
  try {
    decoded = decodeURIComponent(path);
  } catch {
    return null;
  }
  const file = normalize(join(CLIENT_DIR, decoded));
  if (!file.startsWith(CLIENT_DIR + sep)) return null;
  const found = await stat(file).catch(() => null);
  return found?.isFile() ? file : null;
}

/** A built file, or index.html for a path that names none, as a single-page application needs. */
async function serveFile(path: string): Promise<Response> {
  const file = (await findFile(path)) ?? join(CLIENT_DIR, 'index.html');
  const headers = new Headers({
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
    // Vite names the files under /assets/ by their content, so they never change.
    'Cache-Control': path.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
  });
  return new Response(await readFile(file), { headers });
}

const config = readConfig(process.env);
if (!sessionSecret(config)) {
  console.error(`SESSION_SECRET must be set to at least ${SESSION_SECRET_MIN} characters.`);
  process.exit(1);
}

const app = createApp({
  config: () => config,
  assets: (c) => serveFile(c.req.path),
});

const port = Number(process.env.PORT ?? 8080);
const server = serve({ fetch: app.fetch, port, hostname: process.env.HOST ?? '0.0.0.0' }, () => {
  console.log(`Listening on port ${port}`);
});

// A container is stopped with SIGTERM: finish the requests under way, then leave.
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
