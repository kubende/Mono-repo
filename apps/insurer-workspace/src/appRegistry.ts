import type { AppEntry } from '@ginja/app-registry';
import { Activity, FileText, Settings, ShieldCheck, Users } from 'lucide-react';

/**
 * Apps available inside the Insurer console.
 *
 * To configure a new app: add an entry here, then mount its routes in `routes.tsx`.
 * `roles` restricts visibility; omit to show the app to every signed-in user.
 */
export const insurerApps: AppEntry[] = [
  {
    id: 'policies',
    name: 'Policies',
    description: 'Group schemes and individual covers under management.',
    path: '/policies',
    icon: FileText,
  },
  {
    id: 'claims',
    name: 'Claims',
    description: 'Inbound claims awaiting adjudication.',
    path: '/claims',
    icon: ShieldCheck,
  },
  {
    id: 'members',
    name: 'Members',
    description: 'Member roster across all group schemes.',
    path: '/members',
    icon: Users,
  },
  {
    id: 'underwriting',
    name: 'Underwriting',
    description: 'Risk assessment and pricing decisions.',
    path: '/underwriting',
    icon: Activity,
    roles: ['underwriter'],
  },
  {
    id: 'settings',
    name: 'Settings',
    description: 'Tenant configuration.',
    path: '/settings',
    icon: Settings,
  },
];
