import { describe, expect, it } from 'vitest';
import { createApp } from './app';
import { isAllowed } from './auth/allowlist';
import { createSessionToken, readSessionToken, SESSION_COOKIE } from './auth/session';
import type { Config } from './config';

const SECRET = 'test-secret-test-secret-test-secret-0123';
const ORIGIN = 'https://app.test';

/** The application with the given settings, its website a page that names the path it was asked for. */
function appWith(config: Config = {}) {
  return createApp({
    config: () => ({ SESSION_SECRET: SECRET, PUBLIC_ORIGIN: ORIGIN, ...config }),
    assets: async (c) => new Response(`page ${c.req.path}`),
  });
}

/** A Cookie header that carries a session for the demo user. */
async function sessionCookie(secret = SECRET): Promise<string> {
  const token = await createSessionToken({ email: 'ada@example.com', name: 'Ada' }, secret);
  return `${SESSION_COOKIE}=${token}`;
}

describe('pages', () => {
  it.each(['/', '/signin', '/favicon.svg', '/assets/index-abc.js'])(
    'serves %s to anyone',
    async (path) => {
      const response = await appWith().request(path);
      expect(response.status).toBe(200);
      expect(await response.text()).toBe(`page ${path}`);
    },
  );

  it.each(['/dashboard', '/settings', '/anything/else'])(
    'sends a visitor without a session from %s to the sign-in page',
    async (path) => {
      const response = await appWith().request(path);
      expect(response.status).toBe(302);
      expect(response.headers.get('Location')).toBe('/signin');
    },
  );

  it('serves a protected page with a session', async () => {
    const response = await appWith().request('/dashboard', {
      headers: { Cookie: await sessionCookie() },
    });
    expect(response.status).toBe(200);
  });

  it('sends someone already signed in from the sign-in page to the dashboard', async () => {
    const response = await appWith().request('/signin', {
      headers: { Cookie: await sessionCookie() },
    });
    expect(response.headers.get('Location')).toBe('/dashboard');
  });
});

describe('the API', () => {
  it('answers 401 without a session', async () => {
    const response = await appWith().request('/api/v1/me');
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: 'unauthorized' });
  });

  it('answers with the signed-in user', async () => {
    const response = await appWith().request('/api/v1/me', {
      headers: { Cookie: await sessionCookie() },
    });
    expect(await response.json()).toEqual({ email: 'ada@example.com', name: 'Ada' });
  });

  it('refuses a session signed with another secret', async () => {
    const cookie = await sessionCookie('another-secret-another-secret-another-0');
    const response = await appWith().request('/api/v1/me', { headers: { Cookie: cookie } });
    expect(response.status).toBe(401);
  });

  it('refuses a change that comes from another origin', async () => {
    const response = await appWith().request('/api/v1/anything', {
      method: 'POST',
      headers: { Cookie: await sessionCookie(), Origin: 'https://evil.test' },
    });
    expect(response.status).toBe(403);
  });

  it('answers 404 in JSON for a route it does not have', async () => {
    const response = await appWith().request('/api/v1/nope', {
      headers: { Cookie: await sessionCookie() },
    });
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'not_found' });
  });
});

describe('signing in', () => {
  it('offers only the ways that are set up', async () => {
    const none = await appWith().request('/auth/methods');
    expect(await none.json()).toEqual({ google: false, demo: false });
    const both = await appWith({
      GOOGLE_CLIENT_ID: 'id',
      GOOGLE_CLIENT_SECRET: 'secret',
      DEMO_LOGIN: 'true',
    }).request('/auth/methods');
    expect(await both.json()).toEqual({ google: true, demo: true });
  });

  it('offers nothing without a usable session secret', async () => {
    const response = await appWith({ SESSION_SECRET: 'short', DEMO_LOGIN: 'true' }).request(
      '/auth/methods',
    );
    expect(await response.json()).toEqual({ google: false, demo: false });
  });

  it('sends the browser to Google with a state and a PKCE challenge', async () => {
    const response = await appWith({
      GOOGLE_CLIENT_ID: 'id',
      GOOGLE_CLIENT_SECRET: 'secret',
    }).request('/auth/google');
    const location = new URL(response.headers.get('Location') ?? '');
    expect(location.origin).toBe('https://accounts.google.com');
    expect(location.searchParams.get('redirect_uri')).toBe(`${ORIGIN}/auth/google/callback`);
    expect(location.searchParams.get('code_challenge_method')).toBe('S256');
    expect(response.headers.getSetCookie().join(';')).toContain('oauth_state=');
  });

  it('refuses a callback whose state does not match', async () => {
    const response = await appWith({
      GOOGLE_CLIENT_ID: 'id',
      GOOGLE_CLIENT_SECRET: 'secret',
    }).request('/auth/google/callback?code=c&state=one', {
      headers: { Cookie: 'oauth_state=two; oauth_verifier=v' },
    });
    expect(response.headers.get('Location')).toBe('/signin?error=failed');
  });

  it('signs the demo user in only when the demo sign-in is on', async () => {
    const post = { method: 'POST', headers: { Origin: ORIGIN } };
    const off = await appWith().request('/auth/demo', post);
    expect(off.status).toBe(404);
    const on = await appWith({ DEMO_LOGIN: 'true' }).request('/auth/demo', post);
    expect(on.headers.get('Location')).toBe('/dashboard');
    const cookie = on.headers.getSetCookie()[0] ?? '';
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    const token = /session=([^;]+)/.exec(cookie)?.[1] ?? '';
    expect((await readSessionToken(token, SECRET))?.user.email).toBe('demo@example.com');
  });

  it('signs out by removing the cookie', async () => {
    const response = await appWith().request('/auth/signout', {
      method: 'POST',
      headers: { Cookie: await sessionCookie(), Origin: ORIGIN },
    });
    expect(response.headers.get('Location')).toBe('/');
    expect(response.headers.getSetCookie()[0]).toMatch(/^session=;/);
  });
});

describe('the allow-list', () => {
  it.each([
    ['ada@example.com', 'Ada@Example.com', true],
    ['ada@example.com, grace@example.com', 'grace@example.com', true],
    ['@example.com', 'anyone@example.com', true],
    ['@example.com', 'anyone@notexample.com', false],
    ['*', 'anyone@anywhere.test', true],
    ['', 'ada@example.com', false],
    ['ada@example.com', 'grace@example.com', false],
  ])('with %j, %s is allowed: %s', (list, email, allowed) => {
    expect(isAllowed({ ALLOWED_EMAILS: list }, email)).toBe(allowed);
  });
});
