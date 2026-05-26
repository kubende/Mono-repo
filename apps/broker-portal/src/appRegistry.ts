import type { AppEntry } from '@ginja/app-registry';
import { DollarSign, FileText, TrendingUp, Users } from 'lucide-react';

/**
 * Apps available inside the Broker console.
 *
 * To configure a new app: add an entry here, then mount its routes in `routes.tsx`.
 * `roles` restricts visibility; omit to show the app to every signed-in user.
 */
export const brokerApps: AppEntry[] = [
  {
    id: 'policies',
    name: 'My policies',
    description: "Policies you've placed with carriers.",
    path: '/policies',
    icon: FileText,
  },
  {
    id: 'leads',
    name: 'Leads',
    description: 'Prospects in the pipeline.',
    path: '/leads',
    icon: TrendingUp,
  },
  {
    id: 'clients',
    name: 'Clients',
    description: 'Active client roster.',
    path: '/clients',
    icon: Users,
  },
  {
    id: 'commissions',
    name: 'Commissions',
    description: 'Payouts and statements.',
    path: '/commissions',
    icon: DollarSign,
    roles: ['broker_admin'],
  },
];
