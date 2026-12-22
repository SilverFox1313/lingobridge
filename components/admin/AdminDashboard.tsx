'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Menu, X } from 'lucide-react';
import { LingoBridgeLogo } from '@/components/LingoBridgeLogo';
import { AdminOverview } from '@/components/admin/AdminOverview';
import { AdminLeadsSection } from '@/components/admin/AdminLeadsSection';
import { AdminProfilesSection } from '@/components/admin/AdminProfilesSection';
import { AdminAssignmentsSection } from '@/components/admin/AdminAssignmentsSection';
import { AdminPaymentsSection } from '@/components/admin/AdminPaymentsSection';
import { AdminModulePlaceholder } from '@/components/admin/AdminModulePlaceholder';
import {
  ADMIN_NAV_ITEMS,
  isAdminSectionId,
  type AdminSectionId,
} from '@/components/admin/adminTypes';
import { useAuth } from '@/context/AuthContext';
import { getRoleLabel } from '@/lib/validation';

export function AdminDashboard() {
  const { profile, signOut } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [activeSection, setActiveSection] = useState<AdminSectionId>(() => {
    if (typeof window === 'undefined') return 'overview';
    const param = new URLSearchParams(window.location.search).get('section');
    return isAdminSectionId(param) ? param : 'overview';
  });

  const displayName = profile?.full_name ?? 'Administrador';
  const roleLabel = profile ? getRoleLabel(profile.role) : 'Administrador';

  const activeNavItem =
    ADMIN_NAV_ITEMS.find((item) => item.id === activeSection) ??
    ADMIN_NAV_ITEMS[0];

  useEffect(() => {
    if (!sidebarOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sidebarOpen]);

  function handleNavigate(section: AdminSectionId) {
    setActiveSection(section);
    setSidebarOpen(false);

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (section === 'overview') {
        url.searchParams.delete('section');
      } else {
        url.searchParams.set('section', section);
      }
      window.history.replaceState({}, '', url.toString());
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      router.replace('/login');
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F7F8] flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#111111]/40 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar / Mobile hamburger drawer */}
      <aside
        aria-label="Menú lateral de administración"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-white p-4 shadow-[0_18px_50px_-20px_rgba(17,17,17,0.14)] transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-3">
          <LingoBridgeLogo />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú lateral"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#5B616E] transition-colors hover:bg-[#F6F7F8] hover:text-[#111111] lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav
          aria-label="Navegación del panel de administración"
          className="mt-4 flex-1 space-y-1.5 overflow-y-auto"
        >
          <div className="px-3 pb-2">
            <span className="inline-flex items-center rounded-full bg-[#C8F34A] px-3 py-1 text-[11px] font-bold text-[#111111]">
              {roleLabel}
            </span>
          </div>

          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-left text-sm transition-colors ${
                  isActive
                    ? 'bg-[#111111] font-semibold text-white'
                    : 'text-[#5B616E] hover:bg-[#F6F7F8] hover:text-[#111111]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#C8F34A]' : 'text-[#5B616E]'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-4 rounded-3xl bg-[#F6F7F8] p-4">
          <div className="mb-3 px-1">
            <p className="truncate font-display text-sm font-bold text-[#111111]">
              {displayName}
            </p>
            <p className="truncate text-xs text-[#5B616E]">
              {profile?.email ?? ''}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-[#111111] shadow-[0_6px_18px_-10px_rgba(17,17,17,0.12)] transition-colors hover:bg-[#F45B35] hover:text-white disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {signingOut ? 'Cerrando sesión...' : 'Cerrar sesión'}
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-20 items-center justify-between gap-4 px-5 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú lateral"
              aria-expanded={sidebarOpen}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#111111] shadow-[0_6px_18px_-10px_rgba(17,17,17,0.12)] transition-colors hover:bg-[#FDEFE4] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold text-[#111111]">
                {activeNavItem.label}
              </h1>
              <p className="hidden text-xs text-[#5B616E] sm:block">
                Panel de Administración · LingoBridge
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden rounded-full bg-white px-4 py-2 text-right shadow-[0_6px_18px_-10px_rgba(17,17,17,0.08)] sm:flex sm:items-center sm:gap-2.5">
              <span className="text-sm font-semibold text-[#111111]">
                {displayName}
              </span>
              <span className="rounded-full bg-[#C8F34A] px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
                {roleLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#F45B35] whitespace-nowrap disabled:opacity-60 lg:hidden"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Salir
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-12 sm:px-6 lg:px-10">
          {activeSection === 'overview' ? (
            <AdminOverview
              adminName={displayName}
              onNavigate={handleNavigate}
            />
          ) : activeSection === 'leads' ? (
            <AdminLeadsSection />
          ) : activeSection === 'profiles' ? (
            <AdminProfilesSection />
          ) : activeSection === 'assignments' ? (
            <AdminAssignmentsSection />
          ) : activeSection === 'payments' ? (
            <AdminPaymentsSection />
          ) : (
            <AdminModulePlaceholder
              moduleId={activeSection}
              onBackToOverview={() => handleNavigate('overview')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
