import type { ReactNode } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { AppShell, type Section } from './components/AppShell';
import { ConfirmProvider } from './confirm';
import { Components } from './pages/Components';
import { Dashboard } from './pages/Dashboard';
import { Landing } from './pages/Landing';
import { NotFound } from './pages/NotFound';
import { Settings } from './pages/Settings';
import { SignIn } from './pages/SignIn';
import { useLocation } from './router';

/**
 * The tabs of the signed-in pages. A page under a tab's path (/settings/x)
 * belongs to that tab.
 */
const SECTIONS: Section[] = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/components', label: 'Components', icon: 'components' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
];

/**
 * The website: one page per path. The public pages ('/' and '/signin') stand
 * on their own; every other page is inside the signed-in frame. The server
 * (src/server/pages.ts) keeps visitors without a session away from those.
 */
export function App() {
  const location = useLocation();
  const { path } = location;
  if (path === '/') return <Landing />;
  if (path === '/signin') return <SignIn />;
  let page: ReactNode = <NotFound />;
  if (path === '/dashboard') page = <Dashboard />;
  else if (path === '/components') page = <Components />;
  else if (path === '/settings') page = <Settings />;
  return (
    <ConfirmProvider>
      <AppShell sections={SECTIONS} location={location}>
        {page}
      </AppShell>
      <Toaster position="bottom-center" />
    </ConfirmProvider>
  );
}
