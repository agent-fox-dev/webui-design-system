# Agent Instructions

Instructions for coding agents (Claude Code, Cursor, Codex, …) working with
this repository. It is a **template**: a design system, an application frame
and a working sign-in, extracted from [Alexandria](https://github.com/mickume/alexandria),
to start other web UIs with the same look and feel.

You are here for one of three jobs. Find yours, then read the parts it names.

| Job | Read |
|---|---|
| Start a **new application** from this template | [Adopt the template](#adopt-the-template), then everything below it |
| Build pages and features **in an application made from it** | [Build with the framework](#build-with-the-framework), [Design rules](#design-rules) |
| **Deploy** an application | [Deploy](#deploy), `docs/deployment.md` |

Before changing anything: read `README.md`, this file, and
`docs/design-system.md`; run `git status` and `make check`.

## What is in the repository

```
index.html               # The website's HTML entry (Vite); the page title is here
public/                  # Files served as they are (favicon.svg)
src/web/                 # The React website
src/web/theme.css        # DESIGN SYSTEM: colours, radii, the Tailwind theme (light and dark)
src/web/motion.css       # DESIGN SYSTEM: easings, durations, keyframes (GodUI's)
src/web/styles.css       # DESIGN SYSTEM: defaults of plain elements, the frame, shared parts
src/web/components/ui/   # DESIGN SYSTEM: vendored shadcn/ui components (GodUI's animated versions)
src/web/components/      # DESIGN SYSTEM: AppShell, Icon and Mark, BarChart and TrendChart
src/web/confirm.tsx      # DESIGN SYSTEM: useConfirm, the one confirmation dialog
src/web/router.tsx       # FRAMEWORK: useLocation, navigate, <Link> (no router library)
src/web/api.ts           # FRAMEWORK: api() for calls to /api/v1, typed helpers
src/web/hooks/           # FRAMEWORK: useLoaded (load on mount), useAnimateOnChange
src/web/brand.ts         # APP: the application's name and tagline
src/web/app.css          # APP: styles only this application has
src/web/App.tsx          # APP: the tabs, and which page each path shows
src/web/pages/           # APP: the pages (sample: Landing, SignIn, Dashboard, Components, Settings)
src/server/app.ts        # FRAMEWORK: the Hono application, the same on every platform
src/server/pages.ts      # FRAMEWORK: which pages are public; everything else needs a session
src/server/auth/         # FRAMEWORK: Google sign-in, the signed session cookie, the allow-list
src/server/config.ts     # FRAMEWORK: the deployment's settings, in one shape
src/server/api.ts        # APP: the JSON API under /api/v1 (sample: /me, /overview)
src/server/worker.ts     # The Cloudflare entry point
src/server/node.ts       # The standalone (container) entry point
wrangler.jsonc           # Cloudflare deployment
Dockerfile, compose.yaml # Container deployment
docs/                    # design-system.md, deployment.md
```

Files marked **DESIGN SYSTEM** carry the look and feel. Files marked
**FRAMEWORK** carry the plumbing. Files marked **APP** are the sample
application: they are what you replace.

Tests live next to the code as `*.test.ts`.

## Quality commands

TypeScript 6, Node.js 22 or later.

| Command | What it does |
|---|---|
| `make dev` | Run the website and the server at http://localhost:5173 (needs `.dev.vars`) |
| `make build` | Build for Cloudflare into `dist/` |
| `make node` | Build the standalone Node.js server into `dist/node/` |
| `make image` | Build the container image |
| `make test` | Run the tests (Vitest) |
| `make fmt` / `make vet` / `make lint` | Format, type-check, lint |
| `make check` | `fmt`, `vet`, `lint` and `test`. Must pass before every commit |

## Adopt the template

To start a new application, **copy the whole repository**; do not depend on it
as a package. Every file is then the new project's own, as with shadcn/ui.

1. Copy the files into the new project (GitHub's "Use this template", or copy
   the tree without `.git`, `node_modules` and `dist`). Run `npm install`.
2. `cp .dev.vars.example .dev.vars`, then `make dev`, and open
   http://localhost:5173. "Continue as demo user" signs in without a Google
   project. Confirm that it works before changing anything.
3. Rename the application. All of these, and nothing else:
   - `src/web/brand.ts`: `APP_NAME`, `APP_TAGLINE`
   - `index.html`: `<title>`
   - `package.json`: `name`, `description`
   - `wrangler.jsonc`: `name` (it becomes the workers.dev address)
   - `src/web/components/Icon.tsx` (`Mark`) and `public/favicon.svg`: the mark
   - `README.md`, and the first paragraph of this file
4. Set the brand colour if the application has one: `--brand` in
   `src/web/theme.css`, in both the light and the dark block. Leave the
   neutrals alone unless asked to change the look.
5. Replace the sample application:
   - Pages: rewrite `pages/Landing.tsx`; replace `pages/Dashboard.tsx` and
     `pages/Settings.tsx` with real pages; keep `pages/SignIn.tsx` and
     `pages/NotFound.tsx`. `pages/Components.tsx` is a reference of every
     part: keep it while building, remove it (and its tab) before launch if
     the owner does not want it.
   - Tabs and paths: `SECTIONS` and the path list in `src/web/App.tsx`.
   - API: replace `/overview` in `src/server/api.ts` and its type and helper
     in `src/web/api.ts`.
   - Styles: delete the sample's rules from `src/web/app.css` as their pages go.
6. Run `make check`, then deploy (below).

When copying only the design system **into an existing React project**
instead, take: `theme.css`, `motion.css`, `styles.css`, `components/ui/`,
`components/Icon.tsx`, `components/BarChart.tsx`, `confirm.tsx`,
`lib/utils.ts`, `hooks/use-animate-on-change.ts` and `components.json`. The
project needs Tailwind CSS v4 (`@tailwindcss/vite`), the `@/` alias pointing at
the folder that holds `components/`, and the packages `radix-ui`,
`class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `sonner`
and `tw-animate-css`. Import `theme.css` then `styles.css` once, at the entry.

## Build with the framework

### Add a page

1. Write `src/web/pages/Name.tsx`: a component that returns one `<section>`
   starting with an `<h1>`.
2. Give it a path in `src/web/App.tsx`. For a tab, add it to `SECTIONS` (pick
   an icon from `components/Icon.tsx`, or add a path there).
3. A page is **protected by default**. To make one public, add its path to
   `PUBLIC_PAGES` in `src/server/pages.ts` and return it before the frame in
   `App.tsx`, as `Landing` is. A page's path must not contain a dot.
4. Link to pages with `<Link to="/path">` from `router.tsx`, or `navigate()`.
   Use a plain `<a href>` only to leave the website or to let the server
   decide (as "Open the dashboard" on the landing page does).

### Add an API route

1. Add the route in `src/server/api.ts` (or a new file routed from it with
   `api.route('/things', thingRoutes)`). Every route under `/api/v1` already
   requires a session; the user is `c.get('user')` (`email`, `name`).
2. Errors are JSON with a stable `error` code: `c.json({ error: 'not_found' }, 404)`.
3. Add a typed helper in `src/web/api.ts` (`export const getThings = () => api<Thing[]>('/things')`).
   `api()` sends JSON, throws `ApiError` on failure, and sends the browser to
   the sign-in page on a 401.
4. Load data in a page with `useLoaded(getThings)` and render its three
   states: `loading`, `failed`, `ready`. See `pages/Dashboard.tsx`.
5. Test the route in `src/server/*.test.ts` with `createApp(...).request(...)`,
   as `app.test.ts` does.

### Keep both platforms working

The application must run on Cloudflare Workers **and** on Node.js. Therefore:

- Code under `src/server/` other than `worker.ts` and `node.ts` uses only web
  standards (`fetch`, `Request`, `crypto.subtle`) and Hono. No `node:` imports,
  no Cloudflare bindings.
- Settings are read through `Config` (`src/server/config.ts`), never from
  `process.env` or `c.env` directly. To add a setting: add it to `Config` and
  to `KEYS`, document it in `.dev.vars.example`, `.env.example` and
  `docs/deployment.md`.
- The template has **no database**. When the application needs storage, define
  an interface for it in `src/server/`, pass an implementation through
  `Platform` in `app.ts`, and write one per platform (for example D1 in
  `worker.ts`, SQLite or Postgres in `node.ts`). If the application will only
  ever run on one platform, say so in the README and remove the other entry
  point instead of leaving it broken.

### Sign-in and sessions

- "Sign in with Google" (OAuth 2.0 with PKCE) is on when `GOOGLE_CLIENT_ID`
  and `GOOGLE_CLIENT_SECRET` are set. `ALLOWED_EMAILS` says who may sign in:
  addresses, `@domains`, or `*`. Empty means nobody.
- The session is a signed cookie (HS256 with `SESSION_SECRET`), 30 days,
  renewed in use. Nothing is stored server-side, so a single session cannot be
  revoked; changing `SESSION_SECRET` ends all of them.
- `DEMO_LOGIN=true` adds a one-click sign-in as a fixed demo user. It is for
  development. **Never set it in a production deployment.**
- Changes (`POST`, `PUT`, `PATCH`, `DELETE`) must carry the site's own
  `Origin`. `fetch` from the website does that by itself.
- To add another provider, follow `src/server/auth/google.ts` and its two
  routes in `auth/routes.ts`, end with `startSession(c, { email, name })`, and
  report it in `/auth/methods` so that the sign-in page can offer it.

## Design rules

The look and feel is Alexandria's. Keep it by following these rules; the
reasons and every part are in `docs/design-system.md`, and every part is shown
on the `/components` page of the running application.

1. **Use what exists first.** Before writing markup or CSS, look for the part
   in `components/ui/` (Button, Input, Textarea, Label, NativeSelect, Card,
   Badge, Alert, AlertDialog, DropdownMenu, Spinner, Toaster) and for the
   class in `styles.css` (`.surface`, `.list-box`, `.data-table`,
   `.blankslate`, `.stacked-form`, `.inline-form`, `.facts`, `.meta-line`,
   `.danger-zone`, `.dropzone`, `.reading`, `.sections`, …).
2. **Colours come from the theme only.** Use the variables (`var(--border)`)
   or their Tailwind utilities (`bg-card`, `text-muted-foreground`). Never
   write a colour value in a page or in `app.css`. Never use Tailwind's
   palette (`bg-blue-500`, `text-gray-600`). That is what keeps dark mode right.
3. **Light and dark follow the system.** There is no theme switch and no
   `.dark` class. Check both after every visual change.
4. **Two levels of surface.** The page is `--background`; what sits on it
   (header, lists, tables, boxes) is `--card` with a hairline border and
   `--shadow-surface`: the class `.surface`. No other shadows, no gradients,
   no blurs.
5. **One brand colour, used sparingly.** `--brand` is for the mark, the line
   under the current tab, a highlight and the text selection. Links, buttons
   and focus rings stay neutral.
6. **One main action per screen:** the default (dark) `Button`. Everything
   else is `outline` or `ghost`; `destructive` only for what destroys.
7. **Say what happened in a toast** (`toast()` from `sonner`); **ask before
   what cannot be undone** with `useConfirm()`. Never use `window.alert` or
   `window.confirm`.
8. **Motion is GodUI's.** Use the tokens of `motion.css`
   (`var(--godui-duration-fast)`, `var(--ease-out-expo)`, `ease-spring-snappy`).
   Animate only `transform`, `opacity` and colours. Reduced motion is already
   honoured by the tokens.
9. **It must work at 375 px wide** with no horizontal scrolling, and by
   keyboard, with visible focus.
10. **Where styles go.** A one-off: Tailwind utilities on the element. A part
    used on several pages of this application: a class in `app.css`, inside
    `@layer components`. `styles.css`, `theme.css` and `motion.css` change
    only when the design system itself changes.
11. **Adding a component:** `npx shadcn@latest add @godui/<name>` when GodUI
    has it (animated), else `npx shadcn@latest add <name>`. `components.json`
    names both registries. The files under `components/ui/` are vendored: they
    are updated by adding them again, and otherwise left as published.
12. **Icons:** `Icon` from `components/Icon.tsx` for navigation and actions;
    `lucide-react` is available for anything it lacks. Icons are decorative:
    the label beside them, or an `aria-label` on an icon-only button, says
    what the control does.

## Deploy

Full steps, settings and troubleshooting are in `docs/deployment.md`. In short:

**Cloudflare Workers**

```
npx wrangler login                       # or set CLOUDFLARE_API_TOKEN
npx wrangler secret put SESSION_SECRET   # 32+ random characters
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put ALLOWED_EMAILS
npm run deploy                           # vite build && wrangler deploy
```

**Container**

```
cp .env.example .env                     # fill in the same settings
docker build -t my-app .
docker run -d -p 8080:8080 --env-file .env my-app
```

Rules for an agent deploying:

- **Ask before deploying to production**, and before creating or changing
  secrets. Deploying is outward-facing.
- Never commit `.dev.vars` or `.env`, and never put a secret in
  `wrangler.jsonc`, the Dockerfile, or the source.
- The Google OAuth client must list `<origin>/auth/google/callback` as a
  redirect URI for every origin the application is opened at.
- Behind a proxy that ends TLS (most container platforms), set
  `PUBLIC_ORIGIN` to the public `https://` address. Without it sign-in and
  every change are refused.
- After a deploy, check: `GET /healthz` answers `{"ok":true}`; `/dashboard`
  without a session redirects to `/signin`; signing in lands on `/dashboard`.

## Working agreements

- Run `make check` before every commit; conventional commit messages
  (`feat:`, `fix:`, `docs:`, …).
- One coherent change per session; no unrelated fixes.
- When behaviour, settings or the design system change, update `README.md`,
  `docs/` and this file in the same change.
