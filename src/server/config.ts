/**
 * The settings of a deployment. On Cloudflare they are the Worker's variables
 * and secrets (wrangler.jsonc, `wrangler secret put`, .dev.vars locally); in a
 * container they are environment variables. Both entry points (worker.ts and
 * node.ts) hand them to the application in this one shape.
 */
export interface Config {
  /** Signs the session cookie; at least 32 characters. Without it nobody can sign in. */
  SESSION_SECRET?: string;
  /** The OAuth client id of the Google project; with the secret, turns on "Sign in with Google". */
  GOOGLE_CLIENT_ID?: string;
  /** The OAuth client secret of the Google project. */
  GOOGLE_CLIENT_SECRET?: string;
  /** Google's authorization endpoint; set only to point tests at a fake. */
  GOOGLE_AUTH_URL?: string;
  /** Google's token endpoint; set only to point tests at a fake. */
  GOOGLE_TOKEN_URL?: string;
  /**
   * Who may sign in with Google: comma-separated addresses (`ada@example.com`),
   * whole domains (`@example.com`), or `*` for any Google account. Empty, nobody.
   */
  ALLOWED_EMAILS?: string;
  /** The site's own origin, such as https://app.example.com; unset, the origin requests reach. */
  PUBLIC_ORIGIN?: string;
  /** 'true' adds a one-click demo sign-in that needs no Google project. For development only. */
  DEMO_LOGIN?: string;
}

/** The names of the settings, for reading them out of an environment. */
const KEYS = [
  'SESSION_SECRET',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GOOGLE_AUTH_URL',
  'GOOGLE_TOKEN_URL',
  'ALLOWED_EMAILS',
  'PUBLIC_ORIGIN',
  'DEMO_LOGIN',
] as const satisfies readonly (keyof Config)[];

/** The settings found in `source` (a Worker's env or process.env); empty values count as unset. */
export function readConfig(source: Record<string, unknown>): Config {
  const config: Config = {};
  for (const key of KEYS) {
    const value = source[key];
    if (typeof value === 'string' && value.trim() !== '') config[key] = value.trim();
  }
  return config;
}

/** The shortest secret the session cookie is signed with. */
export const SESSION_SECRET_MIN = 32;

/** The session secret when it is usable, or null. */
export function sessionSecret(config: Config): string | null {
  const secret = config.SESSION_SECRET ?? '';
  return secret.length >= SESSION_SECRET_MIN ? secret : null;
}

/** Whether "Sign in with Google" is set up. */
export function googleEnabled(config: Config): boolean {
  return Boolean(config.GOOGLE_CLIENT_ID && config.GOOGLE_CLIENT_SECRET);
}

/** Whether the demo sign-in is on. */
export function demoEnabled(config: Config): boolean {
  return config.DEMO_LOGIN === 'true';
}

/**
 * The site's own origin: PUBLIC_ORIGIN when the deployment sets it, or else
 * the origin the request reached. Behind a proxy that ends TLS, set it.
 */
export function publicOrigin(config: Config, requestUrl: string): string {
  return config.PUBLIC_ORIGIN || new URL(requestUrl).origin;
}
