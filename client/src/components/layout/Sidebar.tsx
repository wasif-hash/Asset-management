import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { RoleGuard } from '@/components/shared/RoleGuard';

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/assets', label: 'Assets' },
  { to: '/asset-requests', label: 'Asset Requests' },
  { to: '/asset-assignments', label: 'Assignments' },
  { to: '/asset-transfers', label: 'Transfers' },
  { to: '/maintenance-records', label: 'Maintenance' },
  { to: '/employees', label: 'Employees' },
  { to: '/teams', label: 'Teams' },
  { to: '/vendors', label: 'Vendors' },
  { to: '/categories', label: 'Categories' },
];

export function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r border-[var(--border)] p-4 md:block">
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'rounded-md px-3 py-2 text-sm font-medium hover:bg-[var(--muted)]',
                isActive && 'bg-[var(--muted)] text-[var(--primary)]'
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
        <RoleGuard allow={['SUPER_ADMIN']}>
          <NavLink
            to="/users"
            className={({ isActive }) =>
              cn(
                'rounded-md px-3 py-2 text-sm font-medium hover:bg-[var(--muted)]',
                isActive && 'bg-[var(--muted)] text-[var(--primary)]'
              )
            }
          >
            Users
          </NavLink>
        </RoleGuard>
      </nav>
    </aside>
  );
}
