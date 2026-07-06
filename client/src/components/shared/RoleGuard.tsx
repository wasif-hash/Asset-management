import type { ReactNode } from 'react';
import { useAuthStore } from '@/store/authStore';
import type { Role } from '@/types/auth.types';

interface RoleGuardProps {
  allow: Role[];
  children: ReactNode;
}

export function RoleGuard({ allow, children }: RoleGuardProps) {
  const role = useAuthStore((s) => s.user?.role);
  if (!role || !allow.includes(role)) return null;
  return <>{children}</>;
}
