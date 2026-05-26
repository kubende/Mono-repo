import type { RouteObject } from 'react-router-dom';
import { PolicyLayout } from './PolicyLayout';
import { PolicyList } from './PolicyList';
import { PolicyDetail } from './PolicyDetail';

export const policyRoutes: RouteObject[] = [
  {
    path: 'policies',
    element: <PolicyLayout />,
    children: [
      { index: true, element: <PolicyList /> },
      { path: 'renewals', element: <PolicyList statusFilter="renewal" /> },
      { path: 'lapsed', element: <PolicyList statusFilter="lapsed" /> },
      { path: ':id', element: <PolicyDetail /> },
    ],
  },
];
