import { buttonVariants } from '@/components/ui/button';
import { APP_NAME, APP_TAGLINE } from '../brand';
import { Icon, Mark, type IconName } from '../components/Icon';
import { Link } from '../router';

/** What the landing page says the application does. Replace with your own three. */
const FEATURES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'components',
    title: 'One look, everywhere',
    text: 'Warm neutrals, hairline borders, one brand colour and springy motion, in light and in dark.',
  },
  {
    icon: 'lock',
    title: 'Sign-in included',
    text: 'Google sign-in with an allow-list, a signed session cookie and no database to run.',
  },
  {
    icon: 'box',
    title: 'Runs where you want',
    text: 'The same application deploys to Cloudflare Workers or runs as a small container.',
  },
];

/** The public landing page: what the application is, and the way in. */
export function Landing() {
  return (
    <div className="shell">
      <header className="site-header landing-header">
        <Link to="/" className="landing-brand">
          <Mark size={28} />
          <span>{APP_NAME}</span>
        </Link>
        <div className="site-header-actions">
          <Link to="/signin" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Sign in
          </Link>
        </div>
      </header>
      <main className="landing">
        <section className="hero">
          <p className="hero-eyebrow">A starting point</p>
          <h1>{APP_TAGLINE}</h1>
          <p className="hero-lead">
            A design system, an application frame and a working sign-in. Copy it, rename it, and
            start on the pages only your application has.
          </p>
          <div className="hero-actions">
            {/* A plain link, not a <Link>: the server decides between the dashboard and the sign-in page. */}
            <a href="/dashboard" className={buttonVariants({ size: 'lg' })}>
              Open the dashboard
            </a>
            <a href="#features" className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
              What is in it
            </a>
          </div>
        </section>
        <section id="features" className="features" aria-label="Features">
          {FEATURES.map((f) => (
            <article key={f.title} className="surface feature">
              <span className="feature-icon">
                <Icon name={f.icon} size={18} />
              </span>
              <h2>{f.title}</h2>
              <p>{f.text}</p>
            </article>
          ))}
        </section>
      </main>
      <footer className="landing-footer">
        <span>{APP_NAME}</span>
        <span className="muted">Built on shadcn/ui, Tailwind CSS and Hono.</span>
      </footer>
    </div>
  );
}
