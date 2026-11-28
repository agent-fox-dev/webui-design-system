import { Hono } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { demoEnabled, googleEnabled, publicOrigin, sessionSecret } from '../config';
import type { AppEnv } from '../env';
import { HOME_PAGE, SIGN_IN_PAGE } from '../pages';
import { isAllowed } from './allowlist';
import { finishSignIn, startSignIn } from './google';
import { requireSameOrigin } from './middleware';
import { endSession, startSession } from './session';

const STATE_COOKIE = 'oauth_state';
const VERIFIER_COOKIE = 'oauth_verifier';

/** The state and the verifier live for the ten minutes a sign-in may take. */
const FLOW_COOKIE_SECONDS = 600;

/** The user the demo sign-in signs in as. */
const DEMO_USER = { email: 'demo@example.com', name: 'Demo User' };

/**
 * Signing in and out, under /auth/. A sign-in that fails goes back to the
 * sign-in page with ?error=<code>; the page has the words for each code.
 */
export const authRoutes = new Hono<AppEnv>();

/** Which ways of signing in this deployment offers; the sign-in page asks. */
authRoutes.get('/methods', (c) => {
  const config = c.get('config');
  const ready = sessionSecret(config) !== null;
  return c.json({ google: ready && googleEnabled(config), demo: ready && demoEnabled(config) });
});

authRoutes.get('/google', (c) => {
  const config = c.get('config');
  if (!sessionSecret(config) || !googleEnabled(config)) {
    return c.redirect(`${SIGN_IN_PAGE}?error=config`, 302);
  }
  const origin = publicOrigin(config, c.req.url);
  const { url, state, verifier } = startSignIn(config, origin);
  const flowCookie = {
    httpOnly: true,
    secure: origin.startsWith('https:'),
    sameSite: 'Lax',
    path: '/auth/',
    maxAge: FLOW_COOKIE_SECONDS,
  } as const;
  setCookie(c, STATE_COOKIE, state, flowCookie);
  setCookie(c, VERIFIER_COOKIE, verifier, flowCookie);
  return c.redirect(url.toString(), 302);
});

authRoutes.get('/google/callback', async (c) => {
  const config = c.get('config');
  const state = c.req.query('state');
  const code = c.req.query('code');
  const expectedState = getCookie(c, STATE_COOKIE);
  const verifier = getCookie(c, VERIFIER_COOKIE);
  deleteCookie(c, STATE_COOKIE, { path: '/auth/' });
  deleteCookie(c, VERIFIER_COOKIE, { path: '/auth/' });
  const failed = () => c.redirect(`${SIGN_IN_PAGE}?error=failed`, 302);
  if (c.req.query('error') || !code || !state || !expectedState || !verifier) return failed();
  if (state !== expectedState) return failed();
  const identity = await finishSignIn(config, code, verifier, publicOrigin(config, c.req.url));
  if (!identity) return failed();
  if (!isAllowed(config, identity.email)) return c.redirect(`${SIGN_IN_PAGE}?error=private`, 302);
  if (!(await startSession(c, identity))) return c.redirect(`${SIGN_IN_PAGE}?error=config`, 302);
  return c.redirect(HOME_PAGE, 302);
});

/** The demo sign-in: one click, no Google project. Off unless DEMO_LOGIN is 'true'. */
authRoutes.post('/demo', requireSameOrigin, async (c) => {
  if (!demoEnabled(c.get('config'))) return c.json({ error: 'not_found' }, 404);
  if (!(await startSession(c, DEMO_USER))) return c.redirect(`${SIGN_IN_PAGE}?error=config`, 302);
  return c.redirect(HOME_PAGE, 302);
});

authRoutes.post('/signout', requireSameOrigin, (c) => {
  endSession(c);
  return c.redirect('/', 302);
});
