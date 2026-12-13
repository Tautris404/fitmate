import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ADMIN_ROLE, getSessionRole, useSession } from '../../state/session';

/** Renders admin pages only for administrators; others go to login or their profile. */
export function AdminGuard({ children }: { children: ReactNode }) {
  const session = useSession();
  if (!session) return <Navigate to="/login" replace />;
  if (getSessionRole(session) !== ADMIN_ROLE) return <Navigate to="/profile" replace />;
  return children;
}
