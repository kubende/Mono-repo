import { Outlet, useLocation } from 'react-router-dom';
import { SidebarItem } from '@ginja/design-system';
import { CheckCircle2, Clock, Inbox, ShieldCheck, Wallet } from 'lucide-react';

/** Per-app layout for the Claims app: owns the sub-sidebar and chrome below the shell header. */
export function ClaimsLayout() {
  const { pathname } = useLocation();
  const is = (p: string) => pathname === p;

  return (
    <div className="flex flex-1 overflow-hidden">
      <aside className="flex w-56 flex-col border-r bg-card">
        <div className="flex h-12 items-center gap-2 border-b px-4">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">Claims</span>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          <SidebarItem
            href="/claims"
            active={is('/claims')}
            icon={<Inbox className="h-4 w-4" />}
          >
            All claims
          </SidebarItem>
          <SidebarItem
            href="/claims/in-review"
            active={is('/claims/in-review')}
            icon={<Clock className="h-4 w-4" />}
          >
            In review
          </SidebarItem>
          <SidebarItem
            href="/claims/approved"
            active={is('/claims/approved')}
            icon={<CheckCircle2 className="h-4 w-4" />}
          >
            Approved
          </SidebarItem>
          <SidebarItem
            href="/claims/paid"
            active={is('/claims/paid')}
            icon={<Wallet className="h-4 w-4" />}
          >
            Paid
          </SidebarItem>
        </nav>
      </aside>
      <div className="flex-1 overflow-auto p-6">
        <Outlet />
      </div>
    </div>
  );
}
