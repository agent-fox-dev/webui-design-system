import type { Config } from '../config';

/**
 * Whether `email` may sign in. ALLOWED_EMAILS is read on every call; its
 * entries are trimmed and compared case-insensitively. An entry is an address,
 * a domain written `@example.com`, or `*` for anyone.
 */
export function isAllowed(config: Pick<Config, 'ALLOWED_EMAILS'>, email: string): boolean {
  const wanted = email.trim().toLowerCase();
  if (!wanted) return false;
  return (config.ALLOWED_EMAILS ?? '')
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .some(
      (entry) =>
        entry === '*' || entry === wanted || (entry.startsWith('@') && wanted.endsWith(entry)),
    );
}
