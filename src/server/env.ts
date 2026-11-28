import type { Config } from './config';

/** The user a request is authenticated as. */
export interface AuthUser {
  email: string;
  name: string;
}

/** The Hono environment of the application: its per-request variables. */
export interface AppEnv {
  Variables: {
    /** The deployment's settings, set for every request. */
    config: Config;
    /** The authenticated user, set by `requireAuth`. */
    user: AuthUser;
  };
}
