'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Menu, Sparkle, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getRoleLabel } from '@/lib/validation';

interface PlannedModule {
  name: string;
  description: string;
  status: 'En preparación' | 'Próximamente' | 'Listo';
}

interface PortalShellProps {
  title: string;
  description: string;
  plannedModules: PlannedModule[];
}

function getStatusBadgeClass(status: PlannedModule['status']): string {
  switch (status) {
    case 'Listo':
      return 'bg-[#C8F34A] text-[#111111]';
    case 'En preparación':
      return 'bg-amber-100 text-amber-900';
    case 'Próximamente':
      return 'bg-[#FDEFE4] text-[#F45B35]';
  }
}

export function PortalShell({
  title,
  description,
  plannedModules,
}: PortalShellProps) {
  const { profile, signOut } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const displayName = profile?.full_name ?? 'Usuario';
  const roleLabel = profile ? getRoleLabel(profile.role) : '';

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

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-white p-4 shadow-[0_18px_50px_-20px_rgba(17,17,17,0.14)] transition-transform duration-200 lg:static lg:translate-x-0 lg:shadow-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-[#111111] whitespace-nowrap"
          >
            <Sparkle
              className="h-5 w-5 text-[#111111] fill-[#111111]"
              aria-hidden="true"
            />
            <span>LingoBridge</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú lateral"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#5B616E] hover:bg-[#F6F7F8] lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav
          aria-label="Navegación del portal"
          className="mt-4 flex-1 space-y-1.5"
        >
          <div className="px-3 pb-2">
            <span className="inline-flex items-center rounded-full bg-[#C8F34A] px-3 py-1 text-[11px] font-bold text-[#111111]">
              {roleLabel}
            </span>
          </div>
          <div className="rounded-full bg-[#111111] px-4 py-2.5 text-sm font-semibold text-white">
            Resumen general
          </div>
          {plannedModules.map((mod) => (
            <div
              key={mod.name}
              className="flex items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm text-[#5B616E]"
            >
              <span className="truncate">{mod.name}</span>
            </div>
          ))}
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
        <header className="flex h-20 items-center justify-between gap-4 px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú lateral"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#111111] shadow-[0_6px_18px_-10px_rgba(17,17,17,0.12)] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <h1 className="truncate font-display text-lg font-bold text-[#111111]">
              {title}
            </h1>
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

        <main className="mx-auto w-full max-w-5xl flex-1 px-6 pb-12 lg:px-10">
          {/* Welcome card */}
          <div className="soft-card-shadow rounded-3xl bg-[#FDEFE4] p-7 sm:p-9">
            <span className="inline-flex items-center rounded-full bg-[#C8F34A] px-3.5 py-1 text-xs font-bold text-[#111111]">
              Sesión verificada · {roleLabel}
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#3F444E]">
              {description}
            </p>
          </div>

          {/* Clean modules table */}
          <div className="soft-card-shadow mt-6 overflow-hidden rounded-3xl bg-white">
            <div className="flex items-center justify-between px-6 py-5 sm:px-8">
              <h3 className="font-display text-base font-bold text-[#111111]">
                Módulos del portal
              </h3>
              <span className="text-xs font-medium text-[#5B616E]">
                Siguiente fase
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F6F7F8] text-xs font-semibold text-[#5B616E]">
                  <tr>
                    <th className="px-6 py-3.5 sm:px-8">Módulo</th>
                    <th className="px-6 py-3.5">Alcance</th>
                    <th className="px-6 py-3.5 text-right sm:px-8">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {plannedModules.map((mod) => (
                    <tr
                      key={mod.name}
                      className="transition-colors hover:bg-[#F6F7F8]/60"
                    >
                      <td className="px-6 py-4 font-semibold text-[#111111] whitespace-nowrap sm:px-8">
                        {mod.name}
                      </td>
                      <td className="px-6 py-4 text-[#5B616E]">
                        {mod.description}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap sm:px-8">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold ${getStatusBadgeClass(mod.status)}`}
                        >
                          {mod.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
