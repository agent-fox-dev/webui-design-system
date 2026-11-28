import { createApp } from './app';
import { readConfig } from './config';

/** The bindings of the Worker, as wrangler.jsonc declares them; its variables and secrets are read by readConfig. */
interface Env {
  /** The website's built static files. */
  ASSETS: Fetcher;
}

/** The Cloudflare entry point: one Worker serves the website's files and the API. */
const app = createApp({
  config: (env) => readConfig(env as Record<string, unknown>),
  assets: (c) => (c.env as Env).ASSETS.fetch(c.req.raw),
});

export default {
  fetch(request, env, ctx) {
    return app.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
