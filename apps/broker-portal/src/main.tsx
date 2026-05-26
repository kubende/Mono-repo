import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@ginja/auth';
import { routes } from './routes';
import { Providers } from './providers';
import { BROKER_USERS } from './users';
import './index.css';

const enableMocking = async () => {
  if (import.meta.env.PROD) return;
  const { worker } = await import('./mocks/browser');
  return worker.start({ onUnhandledRequest: 'bypass' });
};

enableMocking().then(() => {
  const router = createBrowserRouter(routes);
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <AuthProvider users={BROKER_USERS} storageKey="ginja.broker.session">
        <Providers>
          <RouterProvider router={router} />
        </Providers>
      </AuthProvider>
    </React.StrictMode>,
  );
});
