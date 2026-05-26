import { setupWorker } from 'msw/browser';
import { http, HttpResponse } from 'msw';

const POLICIES = [
  {
    id: 'POL-1001',
    holder: 'Safaricom PLC',
    scheme: 'Group · Comprehensive',
    members: 14820,
    status: 'active',
  },
  {
    id: 'POL-1002',
    holder: 'Equity Bank',
    scheme: 'Group · Inpatient',
    members: 9450,
    status: 'active',
  },
  {
    id: 'POL-1003',
    holder: 'KCB Group',
    scheme: 'Group · Comprehensive',
    members: 11200,
    status: 'renewal',
  },
  {
    id: 'POL-1004',
    holder: 'Standard Chartered',
    scheme: 'Group · Outpatient',
    members: 2810,
    status: 'lapsed',
  },
];

const CLAIMS = [
  {
    id: 'CLM-50231',
    policyId: 'POL-1001',
    member: 'Wanjiru Kamau',
    provider: 'Aga Khan University Hospital',
    amount: 28450,
    status: 'in_review',
    submittedAt: '2026-05-19T08:14:00Z',
  },
  {
    id: 'CLM-50232',
    policyId: 'POL-1001',
    member: 'Otieno Achieng',
    provider: 'MP Shah Hospital',
    amount: 4120,
    status: 'approved',
    submittedAt: '2026-05-18T15:02:00Z',
  },
  {
    id: 'CLM-50233',
    policyId: 'POL-1002',
    member: 'Faith Nyambura',
    provider: 'Nairobi Hospital',
    amount: 92010,
    status: 'submitted',
    submittedAt: '2026-05-20T11:48:00Z',
  },
];

export const worker = setupWorker(
  http.get('/api/policy/policies', () =>
    HttpResponse.json({ items: POLICIES, total: POLICIES.length }),
  ),
  http.get('/api/policy/policies/:id', ({ params }) => {
    const found = POLICIES.find((p) => p.id === params.id);
    return found ? HttpResponse.json(found) : new HttpResponse(null, { status: 404 });
  }),
  http.get('/api/claims/claims', () =>
    HttpResponse.json({ items: CLAIMS, total: CLAIMS.length }),
  ),
  http.get('/api/claims/claims/:id', ({ params }) => {
    const found = CLAIMS.find((c) => c.id === params.id);
    return found ? HttpResponse.json(found) : new HttpResponse(null, { status: 404 });
  }),
);
