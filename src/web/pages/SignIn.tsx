import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { getSignInMethods } from '../api';
import { APP_NAME, APP_TAGLINE } from '../brand';
import { Mark } from '../components/Icon';
import { useLoaded } from '../hooks/use-loaded';
import { Link } from '../router';

/** Why a sign-in was refused, by the code the server sends back in ?error=. */
const MESSAGES: Record<string, string> = {
  private: 'This site is private, and your address is not on its list',
  failed: 'Sign-in failed, please try again',
  config: 'Sign-in is not set up on this deployment',
};

/** The sign-in page: the ways in this deployment offers, and the reason a previous attempt was refused. */
export function SignIn() {
  const error = new URLSearchParams(window.location.search).get('error');
  const message = error ? (MESSAGES[error] ?? MESSAGES.failed) : undefined;
  const methods = useLoaded(getSignInMethods);
  const offered = methods.state === 'ready' ? methods.data : { google: false, demo: false };
  return (
    <main className="signin">
      <div className="signin-card">
        <Link to="/" className="brand" aria-label={`${APP_NAME}, home`}>
          <Mark size={56} />
        </Link>
        <h1>{APP_NAME}</h1>
        <p className="lead">{APP_TAGLINE}</p>
        {message && (
          <Alert variant="destructive">
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
        <div className="signin-box">
          {methods.state === 'loading' && <Spinner className="mx-auto" />}
          {offered.google && (
            <a className={cn(buttonVariants({ size: 'lg' }), 'w-full')} href="/auth/google">
              Sign in with Google
            </a>
          )}
          {offered.demo && (
            <form method="post" action="/auth/demo" className={offered.google ? 'mt-2' : ''}>
              <Button
                type="submit"
                size="lg"
                variant={offered.google ? 'outline' : 'default'}
                className="w-full"
              >
                Continue as demo user
              </Button>
            </form>
          )}
          {methods.state !== 'loading' && !offered.google && !offered.demo && (
            <Alert>
              <AlertDescription>
                No way of signing in is set up yet. Set SESSION_SECRET and the Google settings, or
                DEMO_LOGIN for development.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </div>
    </main>
  );
}
