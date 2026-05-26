import type { RouteObject } from 'react-router-dom';
import { ClaimsLayout } from './ClaimsLayout';
import { ClaimsList } from './ClaimsList';
import { ClaimDetail } from './ClaimDetail';

export const claimsRoutes: RouteObject[] = [
  {
    path: 'claims',
    element: <ClaimsLayout />,
    children: [
      { index: true, element: <ClaimsList /> },
      { path: 'in-review', element: <ClaimsList statusFilter="in_review" /> },
      { path: 'approved', element: <ClaimsList statusFilter="approved" /> },
      { path: 'paid', element: <ClaimsList statusFilter="paid" /> },
      { path: ':id', element: <ClaimDetail /> },
    ],
  },
];
