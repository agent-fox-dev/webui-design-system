import {
  CodeChallengeMethod,
  decodeIdToken,
  generateCodeVerifier,
  generateState,
  OAuth2Client,
} from 'arctic';
import type { Config } from '../config';

/** Google's endpoints, unless the deployment points them elsewhere (a fake, in tests). */
const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

/** The scopes asked of Google: just enough for the email and the display name. */
const SCOPES = ['openid', 'email', 'profile'];

/** What a sign-in keeps from Google: the email and the display name, nothing else. */
export interface GoogleIdentity {
  email: string;
  name: string;
}

/** The OAuth client, with the callback on the site's origin (the same at both ends of a sign-in). */
function client(config: Config, origin: string): OAuth2Client {
  return new OAuth2Client(
    config.GOOGLE_CLIENT_ID ?? '',
    config.GOOGLE_CLIENT_SECRET ?? '',
    `${origin}/auth/google/callback`,
  );
}

/** Starts the authorization-code flow with PKCE: the URL to send the browser to, with its state and verifier. */
export function startSignIn(
  config: Config,
  origin: string,
): { url: URL; state: string; verifier: string } {
  const state = generateState();
  const verifier = generateCodeVerifier();
  const url = client(config, origin).createAuthorizationURLWithPKCE(
    config.GOOGLE_AUTH_URL ?? AUTH_URL,
    state,
    CodeChallengeMethod.S256,
    verifier,
    SCOPES,
  );
  return { url, state, verifier };
}

/**
 * Exchanges an authorization code for the signed-in identity. The ID token
 * comes straight from Google's token endpoint over TLS, so its claims are read
 * without verifying its signature. Every token Google returns is dropped here.
 * Returns null when the exchange is refused or the identity is unusable.
 */
export async function finishSignIn(
  config: Config,
  code: string,
  verifier: string,
  origin: string,
): Promise<GoogleIdentity | null> {
  try {
    const tokens = await client(config, origin).validateAuthorizationCode(
      config.GOOGLE_TOKEN_URL ?? TOKEN_URL,
      code,
      verifier,
    );
    const claims = decodeIdToken(tokens.idToken()) as Record<string, unknown>;
    const email = typeof claims.email === 'string' ? claims.email.trim().toLowerCase() : '';
    if (!email || claims.email_verified === false) return null;
    const name = typeof claims.name === 'string' && claims.name.trim() ? claims.name.trim() : email;
    return { email, name };
  } catch {
    return null;
  }
}
