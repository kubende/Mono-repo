import type { ComponentType } from 'react';

/**
 * One entry per "service" inside a console. Drives both the launcher tile grid
 * and the sidebar navigation. Add a new app to a console by adding an entry to
 * the console's registry array and mounting the corresponding routes.
 */
export interface AppEntry {
  /** Stable identifier — used as React key and (later) for permissions. */
  id: string;
  /** Display name shown on the tile and in the sidebar. */
  name: string;
  /** Short description for the launcher tile. */
  description: string;
  /** Route path inside this console (must match the mounted feature route). */
  path: string;
  /** Lucide icon component. */
  icon: ComponentType<{ className?: string }>;
  /** Roles permitted to see this app. Empty/undefined = all signed-in users. */
  roles?: string[];
}

/** Filter a registry by the current user's role. */
export const visibleApps = (registry: AppEntry[], role: string | undefined): AppEntry[] =>
  registry.filter((entry) => !entry.roles?.length || (role && entry.roles.includes(role)));

export { AppSwitcher } from './AppSwitcher';
