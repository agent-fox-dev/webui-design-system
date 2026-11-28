import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { sign, verify } from 'hono/jwt';
import { publicOrigin, sessionSecret } from '../config';
import type { AppEnv, AuthUser } from '../env';

/**
 * The session is a signed cookie and nothing else: a token (HS256, signed with
 * SESSION_SECRET) that carries the user's email and name and an expiry. No
 * database holds it, so the same code runs on Cloudflare and in a container.
 * What that costs: one session cannot be revoked on its own. Changing
 * SESSION_SECRET ends every session at once.
 */

/** The cookie that carries the session. */
export const SESSION_COOKIE = 'session';

/** A session lasts this long after its last renewal. */
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

/** A session in use is signed again once it is this old, which moves its expiry. */
const RENEW_AFTER_SECONDS = 24 * 60 * 60;

function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

/** A signed session token for `user`, valid for SESSION_TTL_SECONDS from now. */
export async function createSessionToken(user: AuthUser, secret: string): Promise<string> {
  const iat = nowSeconds();
  return sign(
    { email: user.email, name: user.name, iat, exp: iat + SESSION_TTL_SECONDS },
    secret,
    'HS256',
  );
}

/** The user of a session token and when it was signed, or null when it is forged, damaged or expired. */
export async function readSessionToken(
  token: string,
  secret: string,
): Promise<{ user: AuthUser; issuedAt: number } | null> {
  try {
    const claims = await verify(token, secret, 'HS256');
    if (typeof claims.email !== 'string' || typeof claims.name !== 'string') return null;
    const issuedAt = typeof claims.iat === 'number' ? claims.iat : 0;
    return { user: { email: claims.email, name: claims.name }, issuedAt };
  } catch {
    return null;
  }
}

/** Cookies are marked Secure whenever the site is served over HTTPS. */
function cookieOptions(c: Context<AppEnv>) {
  return {
    httpOnly: true,
    secure: publicOrigin(c.get('config'), c.req.url).startsWith('https:'),
    sameSite: 'Lax',
    path: '/',
  } as const;
}

/** Signs `user` in: sets the session cookie. False when SESSION_SECRET is missing or too short. */
export async function startSession(c: Context<AppEnv>, user: AuthUser): Promise<boolean> {
  const secret = sessionSecret(c.get('config'));
  if (!secret) return false;
  setCookie(c, SESSION_COOKIE, await createSessionToken(user, secret), {
    ...cookieOptions(c),
    maxAge: SESSION_TTL_SECONDS,
  });
  return true;
}

/** Signs out: removes the session cookie. */
export function endSession(c: Context<AppEnv>): void {
  deleteCookie(c, SESSION_COOKIE, cookieOptions(c));
}

/** The user of the request's session cookie, renewing a session that is a day old, or null. */
export async function sessionUser(c: Context<AppEnv>): Promise<AuthUser | null> {
  const token = getCookie(c, SESSION_COOKIE);
  const secret = sessionSecret(c.get('config'));
  if (!token || !secret) return null;
  const session = await readSessionToken(token, secret);
  if (!session) return null;
  if (nowSeconds() - session.issuedAt > RENEW_AFTER_SECONDS) await startSession(c, session.user);
  return session.user;
}
