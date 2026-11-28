import { Hono } from 'hono';
import { requireAuth } from './auth/middleware';
import type { AppEnv } from './env';

/** What the sample dashboard shows. Replace it with your application's own data. */
export interface Overview {
  metrics: { label: string; value: string; change: string }[];
  /** Sign-ups per day, oldest first. */
  signups: { label: string; count: number }[];
  activity: { id: string; who: string; what: string; when: string; state: 'done' | 'pending' }[];
}

/** Made-up numbers, the same on every request, so the sample needs no database. */
function sampleOverview(): Overview {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const counts = [18, 24, 31, 22, 37, 12, 9, 21, 28, 35, 30, 41, 15, 11];
  return {
    metrics: [
      { label: 'Active users', value: '1,284', change: '+4.1% this week' },
      { label: 'Sign-ups', value: '344', change: '+12 since yesterday' },
      { label: 'Open requests', value: '17', change: '3 waiting on you' },
      { label: 'Uptime', value: '99.98%', change: 'last 30 days' },
    ],
    signups: counts.map((count, i) => ({
      label: `${days[i % 7]}, week ${Math.floor(i / 7) + 1}`,
      count,
    })),
    activity: [
      {
        id: 'a1',
        who: 'Ada Lovelace',
        what: 'Invited two teammates',
        when: '2 minutes ago',
        state: 'done',
      },
      {
        id: 'a2',
        who: 'Grace Hopper',
        what: 'Requested an export',
        when: '14 minutes ago',
        state: 'pending',
      },
      {
        id: 'a3',
        who: 'Alan Turing',
        what: 'Changed the billing plan',
        when: '1 hour ago',
        state: 'done',
      },
      {
        id: 'a4',
        who: 'Edsger Dijkstra',
        what: 'Closed request #212',
        when: '3 hours ago',
        state: 'done',
      },
      {
        id: 'a5',
        who: 'Barbara Liskov',
        what: 'Asked for a review',
        when: 'yesterday',
        state: 'pending',
      },
    ],
  };
}

/** The JSON API under /api/v1/; every route needs a signed-in user. */
export function createApi(): Hono<AppEnv> {
  const api = new Hono<AppEnv>();
  api.use('*', requireAuth);
  api.get('/me', (c) => c.json(c.get('user')));
  api.get('/overview', (c) => c.json(sampleOverview()));
  // Add your routes here, e.g. api.route('/projects', projectRoutes).
  api.all('*', (c) => c.json({ error: 'not_found' }, 404));
  return api;
}
