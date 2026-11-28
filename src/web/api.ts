/**
 * The website's calls to the API under /api/v1/. The session cookie travels
 * with every request on its own; a 401 means the session ended, and sends the
 * browser to the sign-in page.
 */

/** The signed-in user. */
export interface Me {
  email: string;
  name: string;
}

/** What the sample dashboard shows (src/server/api.ts). */
export interface Overview {
  metrics: { label: string; value: string; change: string }[];
  signups: { label: string; count: number }[];
  activity: { id: string; who: string; what: string; when: string; state: 'done' | 'pending' }[];
}

/** An answer of the API that is not a success: its status and its `error` code. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(`${status} ${code}`);
  }
}

/** Calls the API and returns the parsed JSON answer; throws ApiError on any other status. */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined) headers.set('Content-Type', 'application/json');
  const response = await fetch(`/api/v1${path}`, { ...init, headers });
  if (response.status === 401) {
    window.location.assign('/signin');
    throw new ApiError(401, 'unauthorized');
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(response.status, body.error ?? 'error');
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export const getMe = () => api<Me>('/me');
export const getOverview = () => api<Overview>('/overview');

/** Which ways of signing in the deployment offers. */
export async function getSignInMethods(): Promise<{ google: boolean; demo: boolean }> {
  const response = await fetch('/auth/methods');
  if (!response.ok) return { google: false, demo: false };
  return (await response.json()) as { google: boolean; demo: boolean };
}
