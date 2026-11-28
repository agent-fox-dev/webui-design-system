import type { Context } from 'hono';
import { sessionUser } from './auth/session';
import type { AppEnv } from './env';

/**
 * Which pages of the website anyone may open. Every other page needs a
 * session: without one the visitor is sent to the sign-in page. The website's
 * own router (src/web/App.tsx) decides what each path shows; this list decides
 * who gets that far. Add a public page to both.
 */
export const PUBLIC_PAGES: readonly string[] = ['/', '/signin'];

/** The sign-in page, where a visitor without a session is sent. */
export const SIGN_IN_PAGE = '/signin';

/** Where a sign-in lands. */
export const HOME_PAGE = '/dashboard';

/** Hands a request to the website's built files; a path that names no file gets index.html. */
export type Assets = (c: Context<AppEnv>) => Promise<Response>;

/**
 * A path whose last segment has a dot names a file (favicon.svg, robots.txt),
 * not a page, and so does one of the development server's own modules
 * (/@vite/client). Files go to anyone: a page's path never has a dot.
 */
function isFile(path: string): boolean {
  return path.startsWith('/@') || (path.split('/').pop() ?? '').includes('.');
}

/**
 * Serves the website: files and public pages to anyone, every other page only
 * with a session. Someone already signed in skips the sign-in page.
 */
export function servePages(assets: Assets) {
  return async (c: Context<AppEnv>): Promise<Response> => {
    const path = c.req.path;
    if (c.req.method !== 'GET' && c.req.method !== 'HEAD') {
      return c.json({ error: 'not_found' }, 404);
    }
    if (!isFile(path)) {
      const user = await sessionUser(c);
      if (!user && !PUBLIC_PAGES.includes(path)) return c.redirect(SIGN_IN_PAGE, 302);
      if (user && path === SIGN_IN_PAGE) return c.redirect(HOME_PAGE, 302);
    }
    const page = await assets(c);
    // Copy a renewed session cookie onto the file's response.
    const response = new Response(page.body, page);
    for (const cookie of c.res.headers.getSetCookie())
      response.headers.append('Set-Cookie', cookie);
    return response;
  };
}
