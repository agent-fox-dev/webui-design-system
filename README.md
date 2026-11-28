# webui-design-system

A template for web UIs that share one look and feel: the design system,
application frame and sign-in of [Alexandria](https://github.com/mickume/alexandria),
extracted so that other applications can start from them.

- **Design system**: Tailwind CSS v4 with shadcn/ui's theme in warm neutrals,
  one brand colour, GodUI's motion, vendored components, and the shared parts
  of a page (header with tabs, lists, tables, forms, charts). Light and dark
  follow the system.
- **Sample application**: a public landing page, sign-in, and a protected
  dashboard, components reference and settings page.
- **Sign-in**: Google OAuth with an allow-list and a signed session cookie.
  No database.
- **Two ways to deploy, one codebase**: Cloudflare Workers, or a standalone
  Node.js server in a container.

It is a starting point to copy, not a package to depend on.

## Quick start

Needs Node.js 22 or later.

```
npm install
cp .dev.vars.example .dev.vars
npm run dev
```

Open http://localhost:5173 and choose **Open the dashboard**, then
**Continue as demo user** (the demo sign-in is on in `.dev.vars.example`, so
no Google project is needed to look around).

`/components` in the running application shows every part of the design system.

## Make it your own

Rename it (`src/web/brand.ts`, `index.html`, `package.json`, `wrangler.jsonc`,
the mark in `src/web/components/Icon.tsx` and `public/favicon.svg`), set
`--brand` in `src/web/theme.css`, then replace the sample pages in
`src/web/pages/` and the sample API in `src/server/api.ts`.

[`AGENTS.md`](AGENTS.md) has the full steps, the layout of the repository and
the design rules. It is written for coding agents and reads just as well for
people: point your agent at it and ask for the application you want.

## Deploy

| | Build | Run |
|---|---|---|
| Cloudflare Workers | `npm run build` | `npx wrangler deploy` (or `npm run deploy` for both) |
| Container | `docker build -t my-app .` | `docker run -p 8080:8080 --env-file .env my-app` |
| Node.js, no container | `npm run build:node` | `SESSION_SECRET=… npm start` |

Settings (the same names on both platforms):

| Setting | |
|---|---|
| `SESSION_SECRET` | Required. Signs the session cookie; 32 or more random characters |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Turn on "Sign in with Google" |
| `ALLOWED_EMAILS` | Who may sign in: addresses, `@domains`, or `*` |
| `PUBLIC_ORIGIN` | The public address, when behind a proxy that ends TLS |
| `DEMO_LOGIN` | `true` adds a one-click demo sign-in. Development only |

See [`docs/deployment.md`](docs/deployment.md).

## Commands

`make help` lists them: `dev`, `build`, `node`, `image`, `test`, `fmt`, `vet`,
`lint`, and `check` (run it before committing).

## Documentation

- [`AGENTS.md`](AGENTS.md): how to use, copy, adopt and deploy the template
- [`docs/design-system.md`](docs/design-system.md): the tokens, components and parts
- [`docs/deployment.md`](docs/deployment.md): Cloudflare and container deployment

## Credits

Built on [shadcn/ui](https://ui.shadcn.com), [GodUI](https://godui.design),
[Tailwind CSS](https://tailwindcss.com), [Radix](https://www.radix-ui.com),
[Hono](https://hono.dev) and [Arctic](https://arcticjs.dev). MIT licensed.
