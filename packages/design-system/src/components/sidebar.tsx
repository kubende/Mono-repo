import * as React from 'react';
import { cn } from '../lib/utils';

interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  brand?: React.ReactNode;
}

export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  ({ className, brand, children, ...props }, ref) => (
    <aside
      ref={ref}
      className={cn('flex h-screen w-64 flex-col border-r bg-card', className)}
      {...props}
    >
      {brand && (
        <div className="flex h-14 items-center border-b px-4 font-semibold">{brand}</div>
      )}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">{children}</nav>
    </aside>
  ),
);
Sidebar.displayName = 'Sidebar';

interface SidebarItemProps extends React.HTMLAttributes<HTMLAnchorElement> {
  href: string;
  active?: boolean;
  icon?: React.ReactNode;
}

export const SidebarItem = React.forwardRef<HTMLAnchorElement, SidebarItemProps>(
  ({ className, active, icon, children, href, ...props }, ref) => (
    <a
      ref={ref}
      href={href}
      className={cn(
        'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
        active
          ? 'bg-primary/10 text-primary font-medium'
          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </a>
  ),
);
SidebarItem.displayName = 'SidebarItem';
