import type { User } from '@ginja/auth';

export const INSURER_USERS: User[] = [
  {
    id: 'u_sarah',
    email: 'sarah@acme-insurance.co.ke',
    name: 'Sarah Mwangi',
    role: 'underwriter',
    tenant: 'Acme Insurance Ltd',
  },
  {
    id: 'u_david',
    email: 'david@acme-insurance.co.ke',
    name: 'David Kiprop',
    role: 'claims_adjuster',
    tenant: 'Acme Insurance Ltd',
  },
];
