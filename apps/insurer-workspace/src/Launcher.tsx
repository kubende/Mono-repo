import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@ginja/design-system';
import { useAuth } from '@ginja/auth';
import { visibleApps } from '@ginja/app-registry';
import { insurerApps } from './appRegistry';

export function Launcher() {
  const { user } = useAuth();
  const apps = visibleApps(insurerApps, user?.role);

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back, {user?.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            {user?.tenant} · {apps.length} apps available
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((app) => {
            const Icon = app.icon;
            return (
              <Link key={app.id} to={app.path} className="group">
                <Card className="h-full transition-colors group-hover:border-primary">
                  <CardHeader>
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="mt-3">{app.name}</CardTitle>
                    <CardDescription>{app.description}</CardDescription>
                  </CardHeader>
                  <CardContent />
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
