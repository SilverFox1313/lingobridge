'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getDashboardPath } from '@/lib/validation';
import type { UserRole } from '@/types/database';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { user, profile, loading, signOut } = useAuth();
  const router = useRouter();

  const rolesKey = allowedRoles.join(',');
  const isAuthorized = Boolean(
    user &&
      profile &&
      profile.status === 'active' &&
      allowedRoles.includes(profile.role)
  );

  useEffect(() => {
    if (loading) return;

    if (!user || !profile) {
      router.replace('/login');
      return;
    }

    if (profile.status !== 'active') {
      void signOut().finally(() => {
        router.replace('/login');
      });
      return;
    }

    const allowed = rolesKey.split(',') as UserRole[];
    if (!allowed.includes(profile.role)) {
      router.replace(getDashboardPath(profile.role));
    }
  }, [loading, user, profile, rolesKey, router, signOut]);

  if (loading || !isAuthorized) {
    return (
      <div className="hero-peach-glow min-h-screen flex flex-col items-center justify-center gap-3 px-6 text-[#5B616E]">
        <div className="soft-card-shadow flex flex-col items-center gap-3 rounded-3xl bg-white px-8 py-7">
          <Loader2
            className="h-6 w-6 animate-spin text-[#F45B35]"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-[#111111]">
            Verificando acceso a tu portal...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
