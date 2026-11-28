import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { getOverview } from '../api';
import { BarChart } from '../components/BarChart';
import { useLoaded } from '../hooks/use-loaded';

/** The sample dashboard: a row of numbers, a chart and a table, loaded from /api/v1/overview. */
export function Dashboard() {
  const overview = useLoaded(getOverview);
  if (overview.state === 'loading') {
    return (
      <p className="muted flex items-center gap-2">
        <Spinner /> Loading…
      </p>
    );
  }
  if (overview.state === 'failed') {
    return (
      <Alert variant="destructive">
        <AlertDescription>The dashboard could not be loaded. Try again.</AlertDescription>
      </Alert>
    );
  }
  const { metrics, signups, activity } = overview.data;
  return (
    <section className="dashboard">
      <h1>Dashboard</h1>
      <ul className="metrics">
        {metrics.map((m) => (
          <li key={m.label} className="surface metric">
            <span className="metric-label">{m.label}</span>
            <span className="metric-value">{m.value}</span>
            <span className="metric-change">{m.change}</span>
          </li>
        ))}
      </ul>
      <div className="surface dashboard-panel">
        <BarChart
          title="Sign-ups per day"
          bars={signups}
          caption="The last two weeks. Hover a bar for its count."
        />
      </div>
      <h2>Recent activity</h2>
      <div className="surface overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Who</th>
              <th scope="col">What</th>
              <th scope="col">When</th>
              <th scope="col">State</th>
            </tr>
          </thead>
          <tbody>
            {activity.map((a) => (
              <tr key={a.id}>
                <td className="font-medium">{a.who}</td>
                <td>{a.what}</td>
                <td className="muted whitespace-nowrap">{a.when}</td>
                <td>
                  <Badge variant={a.state === 'done' ? 'secondary' : 'outline'}>
                    <span className={a.state === 'pending' ? 'state-pending' : undefined}>
                      {a.state}
                    </span>
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
