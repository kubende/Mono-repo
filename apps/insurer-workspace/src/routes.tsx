import type { RouteObject } from 'react-router-dom';
import { policyRoutes } from '@ginja/features-policy-ui';
import { claimsRoutes } from '@ginja/features-claims-ui';
import { LoginScreen, RequireAuth } from '@ginja/auth';
import { Layout } from './Layout';
import { Launcher } from './Launcher';
import { INSURER_USERS } from './users';

export const routes: RouteObject[] = [
  {
    path: '/login',
    element: <LoginScreen consoleName="Ginja · Insurer Console" demoUsers={INSURER_USERS} />,
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <Layout />
      </RequireAuth>
    ),
    children: [{ index: true, element: <Launcher /> }, ...policyRoutes, ...claimsRoutes],
  },
];
