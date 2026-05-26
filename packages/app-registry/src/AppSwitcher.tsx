import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, LayoutGrid } from 'lucide-react';
import type { AppEntry } from './index';

interface AppSwitcherProps {
  apps: AppEntry[];
}

/** Top-bar dropdown listing the apps available to the current user. */
export function AppSwitcher({ apps }: AppSwitcherProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
      >
        <LayoutGrid className="h-4 w-4" />
        Apps
        <ChevronDown className="h-3 w-3 text-muted-foreground" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full z-20 mt-1 w-80 rounded-md border bg-card p-2 shadow-md">
            <div className="grid grid-cols-3 gap-1">
              {apps.map((app) => {
                const Icon = app.icon;
                return (
                  <Link
                    key={app.id}
                    to={app.path}
                    onClick={() => setOpen(false)}
                    className="flex flex-col items-center gap-1.5 rounded-md p-3 text-center text-xs transition-colors hover:bg-accent"
                  >
                    <Icon className="h-5 w-5 text-primary" />
                    <span className="font-medium">{app.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
