import type { User } from '@ginja/auth';

export const BROKER_USERS: User[] = [
  {
    id: 'u_james',
    email: 'james@karanja-brokers.co.ke',
    name: 'James Karanja',
    role: 'broker',
    tenant: 'Karanja Brokers',
  },
  {
    id: 'u_amina',
    email: 'amina@karanja-brokers.co.ke',
    name: 'Amina Said',
    role: 'broker_admin',
    tenant: 'Karanja Brokers',
  },
];
