import { Link, Outlet } from 'react-router-dom';
import { Button } from '@ginja/design-system';
import { useAuth } from '@ginja/auth';
import { AppSwitcher, visibleApps } from '@ginja/app-registry';
import { LogOut } from 'lucide-react';
import { brokerApps } from './appRegistry';

export function Layout() {
  const { user, signOut } = useAuth();
  const apps = visibleApps(brokerApps, user?.role);

  return (
    <div className="flex h-screen flex-col">
      <header className="flex h-14 flex-shrink-0 items-center justify-between border-b bg-card px-6">
        <div className="flex items-center gap-6">
          <Link to="/" className="font-semibold">
            Ginja · Broker
          </Link>
          <AppSwitcher apps={apps} />
        </div>
        <div className="flex items-center gap-3">
          <div className="text-sm text-muted-foreground">
            Acting on behalf of · {user?.tenant}
          </div>
          <div className="text-sm">
            {user?.name} · <span className="text-muted-foreground">{user?.role}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}
