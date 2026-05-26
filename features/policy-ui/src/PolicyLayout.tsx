import { Outlet, useLocation } from 'react-router-dom';
import { SidebarItem } from '@ginja/design-system';
import { FileText, ListChecks, RefreshCw, XCircle } from 'lucide-react';

/** Per-app layout for the Policies app: owns the sub-sidebar and chrome below the shell header. */
export function PolicyLayout() {
  const { pathname } = useLocation();
  const is = (p: string) => pathname === p;

  return (
    <div className="flex flex-1 overflow-hidden">
      <aside className="flex w-56 flex-col border-r bg-card">
        <div className="flex h-12 items-center gap-2 border-b px-4">
          <FileText className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">Policies</span>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          <SidebarItem
            href="/policies"
            active={is('/policies')}
            icon={<ListChecks className="h-4 w-4" />}
          >
            All policies
          </SidebarItem>
          <SidebarItem
            href="/policies/renewals"
            active={is('/policies/renewals')}
            icon={<RefreshCw className="h-4 w-4" />}
          >
            Renewals due
          </SidebarItem>
          <SidebarItem
            href="/policies/lapsed"
            active={is('/policies/lapsed')}
            icon={<XCircle className="h-4 w-4" />}
          >
            Lapsed
          </SidebarItem>
        </nav>
      </aside>
      <div className="flex-1 overflow-auto p-6">
        <Outlet />
      </div>
    </div>
  );
}
