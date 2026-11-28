# Deployment

One codebase, two targets. `src/server/app.ts` is the whole application; each
target has a small entry point that gives it its settings and the website's
built files.

| | Cloudflare Workers | Container / Node.js |
|---|---|---|
| Entry point | `src/server/worker.ts` | `src/server/node.ts` |
| Build | `npm run build` → `dist/client`, `dist/<name>` | `npm run build:node` → `dist/node/client`, `dist/node/server/node.js` |
| Static files | The Worker's `ASSETS` binding | Read from `dist/node/client` |
| Settings | Variables and secrets of the Worker | Environment variables |
| Config file | `wrangler.jsonc` | `Dockerfile`, `compose.yaml` |

## Settings

| Name | Required | Meaning |
|---|---|---|
| `SESSION_SECRET` | yes | Signs the session cookie. At least 32 characters: `openssl rand -base64 48`. Changing it signs everyone out |
| `GOOGLE_CLIENT_ID` | for Google sign-in | The OAuth client's id |
| `GOOGLE_CLIENT_SECRET` | for Google sign-in | The OAuth client's secret |
| `ALLOWED_EMAILS` | for Google sign-in | Comma-separated: addresses (`ada@example.com`), domains (`@example.com`), or `*` for any Google account. Empty: nobody |
| `PUBLIC_ORIGIN` | behind a TLS proxy | The address people open, such as `https://app.example.com`. Unset: the origin the request reached |
| `DEMO_LOGIN` | no | `true` adds "Continue as demo user". Development only |
| `GOOGLE_AUTH_URL`, `GOOGLE_TOKEN_URL` | no | Point at a fake Google in tests |
| `PORT`, `HOST` | no | Node.js only. Default `8080` and `0.0.0.0` |
| `CLIENT_DIR` | no | Node.js only. Where the website's built files are, if not beside the server |

### The Google OAuth client

At https://console.cloud.google.com/apis/credentials create an OAuth client of
type **Web application**. Add one **authorised redirect URI** per address the
application is opened at:

```
http://localhost:5173/auth/google/callback          (npm run dev)
https://<name>.<account>.workers.dev/auth/google/callback
https://app.example.com/auth/google/callback
```

Only the email and the display name are read from Google; its tokens are not kept.

## Local development

```
cp .dev.vars.example .dev.vars
npm run dev
```

`vite dev` runs the Worker in workerd, Cloudflare's runtime, and reads
`.dev.vars`. To try the standalone server instead:

```
npm run build:node
SESSION_SECRET=$(openssl rand -base64 48) DEMO_LOGIN=true npm start   # http://localhost:8080
```

## Cloudflare Workers

One Worker serves the website's files and the API. Requests for pages go
through the Worker first, so that a visitor without a session is redirected;
files under `/assets/` are served directly.

1. Set the Worker's `name` in `wrangler.jsonc`.
2. Authenticate: `npx wrangler login`, or set `CLOUDFLARE_API_TOKEN` (and
   `CLOUDFLARE_ACCOUNT_ID` when the token cannot list its accounts).
3. Deploy once, so that the Worker exists: `npm run deploy`.
4. Set the settings as secrets, each with `npx wrangler secret put <NAME>`:
   `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
   `ALLOWED_EMAILS`. They can also be set in the dashboard; `keep_vars` in
   `wrangler.jsonc` keeps what the dashboard holds across deploys.
5. Add the Worker's address to the Google client's redirect URIs.
6. For a custom domain, add it under the Worker's **Domains & Routes**, then
   add its redirect URI as well. `PUBLIC_ORIGIN` is not needed on Cloudflare
   unless the Worker sits behind another proxy.

`npm run deploy` is `vite build && wrangler deploy`. The build writes the
Worker's final configuration to `dist/`, and `wrangler deploy` picks it up.
`npx wrangler deploy --dry-run` after a build shows what would be uploaded.

**Deploying from git (Workers Builds):** connect the repository in the
Cloudflare dashboard, with build command `npm run build` and deploy command
`npx wrangler deploy`.

## Container

The image holds Node.js and `dist/node` only: the server is bundled with its
dependencies. It listens on port 8080, runs as the unprivileged `node` user,
answers `GET /healthz` for health checks, and stops cleanly on `SIGTERM`.

```
cp .env.example .env        # fill in SESSION_SECRET and the Google settings
docker build -t my-app .
docker run -d --name my-app -p 8080:8080 --env-file .env my-app
```

or `docker compose up --build -d`.

It keeps no state, so it needs no volume, and any number of copies can run
side by side as long as they share `SESSION_SECRET`.

**Behind a proxy that ends TLS** (a load balancer, an ingress, Fly, Cloud Run,
Caddy, nginx), the server sees plain HTTP and cannot know its public address.
Set `PUBLIC_ORIGIN=https://app.example.com`. It is used for the OAuth redirect
URI, for marking cookies `Secure`, and for checking that changes come from the
site itself.

**Kubernetes:** use `/healthz` for the liveness and readiness probes, and put
the settings in a Secret mounted as environment variables.

## After a deploy

- `curl https://<address>/healthz` answers `{"ok":true}`.
- `curl -I https://<address>/dashboard` answers `302` to `/signin`.
- Signing in with an allowed Google account lands on `/dashboard`.

## Troubleshooting

| What you see | Why |
|---|---|
| The sign-in page says no way of signing in is set up | `SESSION_SECRET` is missing or shorter than 32 characters, or the Google settings are missing |
| Google shows `redirect_uri_mismatch` | The address you opened is not among the client's redirect URIs, or `PUBLIC_ORIGIN` is wrong |
| "This site is private…" after choosing an account | The address is not in `ALLOWED_EMAILS` |
| "Sign-in failed" on every attempt, or sign-out answers `forbidden_origin` | Behind a TLS proxy without `PUBLIC_ORIGIN` |
| The container exits at once | `SESSION_SECRET` is not set; the log says so |

## Adding storage

The template stores nothing. When an application needs a database, keep both
targets working by defining an interface in `src/server/`, passing an
implementation through `Platform` (`src/server/app.ts`), and writing one per
target: for example D1 or KV bound in `wrangler.jsonc` and used from
`worker.ts`, and SQLite or Postgres used from `node.ts`. A container that
writes to disk then needs a volume.
