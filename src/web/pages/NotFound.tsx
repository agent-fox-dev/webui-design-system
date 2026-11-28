import { buttonVariants } from '@/components/ui/button';
import { Link } from '../router';

/** What a path that names no page shows. */
export function NotFound() {
  return (
    <section className="blankslate empty">
      <h1>Nothing here</h1>
      <p className="lead">This page does not exist.</p>
      <Link to="/dashboard" className={buttonVariants({ variant: 'outline' })}>
        Back to the dashboard
      </Link>
    </section>
  );
}
