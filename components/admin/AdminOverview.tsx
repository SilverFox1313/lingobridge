'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  GraduationCap,
  Inbox,
  RefreshCw,
  Users,
  Wallet,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Lead } from '@/types/database';
import {
  ADMIN_MODULES,
  computeMonthlyPaymentStats,
  formatCurrency,
  formatShortDate,
  getCurrentMonthKey,
  getCurrentMonthLabel,
  getLeadStatusMeta,
  getLeadTypeLabel,
  getModuleStatusBadgeClass,
  type AdminSectionId,
} from '@/components/admin/adminTypes';

interface AdminOverviewProps {
  adminName: string;
  onNavigate: (section: AdminSectionId) => void;
}

type RecentLead = Pick<
  Lead,
  'id' | 'full_name' | 'type' | 'status' | 'created_at'
>;

interface OverviewMetrics {
  pendingLeads: number | null;
  activeStudents: number | null;
  activeTeachers: number | null;
  monthBalance: number | null;
  monthIncome: number;
  monthPayouts: number;
  recentLeads: RecentLead[];
  errors: string[];
}

const INITIAL_METRICS: OverviewMetrics = {
  pendingLeads: null,
  activeStudents: null,
  activeTeachers: null,
  monthBalance: null,
  monthIncome: 0,
  monthPayouts: 0,
  recentLeads: [],
  errors: [],
};

function getFriendlySourceError(sourceLabel: string, message?: string): string {
  const normalized = (message ?? '').toLowerCase();
  if (
    normalized.includes('relation') ||
    normalized.includes('does not exist') ||
    normalized.includes('schema cache')
  ) {
    return `${sourceLabel}: tabla no encontrada en Supabase.`;
  }
  if (
    normalized.includes('permission') ||
    normalized.includes('row-level security') ||
    normalized.includes('policy') ||
    normalized.includes('jwt')
  ) {
    return `${sourceLabel}: sin permisos de lectura (revisa políticas RLS de admin).`;
  }
  return `${sourceLabel}: no se pudieron cargar los datos.`;
}

function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return 'Admin';
  return trimmed.split(/\s+/)[0] ?? trimmed;
}

export function AdminOverview({ adminName, onNavigate }: AdminOverviewProps) {
  const [metrics, setMetrics] = useState<OverviewMetrics>(INITIAL_METRICS);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [refreshTick, setRefreshTick] = useState(0);

  const monthLabel = getCurrentMonthLabel();
  const firstName = getFirstName(adminName);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let active = true;
    const client = supabase;
    const monthKey = getCurrentMonthKey();

    async function loadOverview() {
      const nextErrors: string[] = [];

      const [
        pendingLeadsRes,
        activeStudentsRes,
        activeTeachersRes,
        paymentsRes,
        recentLeadsRes,
      ] = await Promise.all([
        client
          .from('leads')
          .select('id', { count: 'exact', head: true })
          .in('status', ['new', 'pending']),
        client
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'student')
          .eq('status', 'active'),
        client
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'teacher')
          .eq('status', 'active'),
        client
          .from('payments')
          .select('type, amount, status, billing_month')
          .ilike('billing_month', `${monthKey}%`),
        client
          .from('leads')
          .select('id, full_name, type, status, created_at')
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

      if (!active) return;

      if (process.env.NODE_ENV !== 'production') {
        console.info('[AdminOverview] leads query result:', {
          pendingCount: pendingLeadsRes.count,
          pendingStatus: pendingLeadsRes.status,
          pendingError: pendingLeadsRes.error
            ? {
                code: pendingLeadsRes.error.code,
                message: pendingLeadsRes.error.message,
                details: pendingLeadsRes.error.details,
                hint: pendingLeadsRes.error.hint,
              }
            : null,
          recentCount: recentLeadsRes.data?.length ?? 0,
          recentStatus: recentLeadsRes.status,
          recentData: recentLeadsRes.data,
          recentError: recentLeadsRes.error
            ? {
                code: recentLeadsRes.error.code,
                message: recentLeadsRes.error.message,
                details: recentLeadsRes.error.details,
                hint: recentLeadsRes.error.hint,
              }
            : null,
        });
      }

      let pendingLeads: number | null = 0;
      if (pendingLeadsRes.error) {
        pendingLeads = null;
        nextErrors.push(
          getFriendlySourceError('Leads', pendingLeadsRes.error.message)
        );
      } else {
        pendingLeads = pendingLeadsRes.count ?? 0;
      }

      let activeStudents: number | null = 0;
      if (activeStudentsRes.error) {
        activeStudents = null;
        nextErrors.push(
          getFriendlySourceError(
            'Estudiantes',
            activeStudentsRes.error.message
          )
        );
      } else {
        activeStudents = activeStudentsRes.count ?? 0;
      }

      let activeTeachers: number | null = 0;
      if (activeTeachersRes.error) {
        activeTeachers = null;
        nextErrors.push(
          getFriendlySourceError('Profesores', activeTeachersRes.error.message)
        );
      } else {
        activeTeachers = activeTeachersRes.count ?? 0;
      }

      let monthIncome = 0;
      let monthPayouts = 0;
      let monthBalance: number | null = 0;
      if (paymentsRes.error) {
        monthBalance = null;
        nextErrors.push(
          getFriendlySourceError('Pagos', paymentsRes.error.message)
        );
      } else {
        const stats = computeMonthlyPaymentStats(paymentsRes.data ?? []);
        monthIncome = stats.incomeTotal;
        monthPayouts = stats.payoutTotal;
        monthBalance = stats.netBalance;
      }

      let recentLeads: RecentLead[] = [];
      if (recentLeadsRes.error) {
        // Avoid duplicating error message if leads count already reported it.
        if (!pendingLeadsRes.error) {
          nextErrors.push(
            getFriendlySourceError(
              'Actividad reciente',
              recentLeadsRes.error.message
            )
          );
        }
      } else {
        recentLeads = recentLeadsRes.data ?? [];
      }

      setMetrics({
        pendingLeads,
        activeStudents,
        activeTeachers,
        monthBalance,
        monthIncome,
        monthPayouts,
        recentLeads,
        errors: nextErrors,
      });
      setLoading(false);
    }

    void loadOverview();

    return () => {
      active = false;
    };
  }, [refreshTick]);

  function handleRefresh() {
    if (!isSupabaseConfigured || loading) return;
    setLoading(true);
    setRefreshTick((prev) => prev + 1);
  }

  const kpiCards = [
    {
      id: 'pending-leads',
      label: 'Leads pendientes',
      value:
        metrics.pendingLeads === null ? '—' : String(metrics.pendingLeads),
      hint:
        metrics.pendingLeads === 1
          ? 'Solicitud nueva'
          : 'Solicitudes nuevas',
      icon: Inbox,
      iconBg: 'bg-[#FDEFE4]',
      iconColor: 'text-[#F45B35]',
      onClick: () => onNavigate('leads'),
    },
    {
      id: 'active-students',
      label: 'Estudiantes activos',
      value:
        metrics.activeStudents === null
          ? '—'
          : String(metrics.activeStudents),
      hint: 'Perfiles con estado activo',
      icon: GraduationCap,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-[#252263]',
      onClick: () => onNavigate('profiles'),
    },
    {
      id: 'active-teachers',
      label: 'Profesores activos',
      value:
        metrics.activeTeachers === null
          ? '—'
          : String(metrics.activeTeachers),
      hint: 'Docentes verificados',
      icon: Users,
      iconBg: 'bg-[#C8F34A]/50',
      iconColor: 'text-[#111111]',
      onClick: () => onNavigate('profiles'),
    },
    {
      id: 'month-balance',
      label: 'Balance del mes',
      value:
        metrics.monthBalance === null
          ? '—'
          : formatCurrency(metrics.monthBalance),
      hint:
        metrics.monthBalance === null
          ? 'Sin conexión a pagos'
          : `Ing. ${formatCurrency(metrics.monthIncome)} · Pag. ${formatCurrency(metrics.monthPayouts)}`,
      icon: Wallet,
      iconBg:
        metrics.monthBalance !== null && metrics.monthBalance < 0
          ? 'bg-red-50'
          : 'bg-emerald-50',
      iconColor:
        metrics.monthBalance !== null && metrics.monthBalance < 0
          ? 'text-red-600'
          : 'text-emerald-700',
      onClick: () => onNavigate('payments'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Compact welcome banner */}
      <div className="soft-card-shadow flex flex-col gap-4 rounded-3xl bg-[#FDEFE4] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="min-w-0">
          <span className="inline-flex items-center rounded-full bg-[#C8F34A] px-3 py-1 text-[11px] font-bold text-[#111111]">
            {monthLabel}
          </span>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
            Hola, {firstName}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#3F444E]">
            Aquí tienes el pulso en vivo de leads, estudiantes, profesores y
            balance mensual de LingoBridge.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={!isSupabaseConfigured || loading}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-white px-4 text-xs font-semibold text-[#111111] shadow-[0_6px_18px_-10px_rgba(17,17,17,0.14)] transition-colors hover:bg-[#111111] hover:text-white disabled:cursor-not-allowed disabled:opacity-60 sm:self-center"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {loading ? 'Actualizando...' : 'Actualizar datos'}
        </button>
      </div>

      {/* Discrete warning banner if Supabase is missing or a query failed */}
      {!isSupabaseConfigured && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-xs leading-relaxed text-amber-950"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <p>
            Supabase aún no está configurado en este entorno. Cuando definas las
            variables de conexión verás aquí los conteos y movimientos en tiempo
            real.
          </p>
        </div>
      )}

      {isSupabaseConfigured && metrics.errors.length > 0 && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-[#F45B35]/20 bg-[#FDEFE4]/70 px-4 py-3 text-xs leading-relaxed text-[#3F444E]"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#F45B35]"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="font-semibold text-[#111111]">
              Algunas métricas no pudieron cargarse
            </p>
            <p>{metrics.errors.join(' ')}</p>
          </div>
        </div>
      )}

      {/* KPI Grid: 2 columns on mobile, 4 on desktop */}
      <section aria-label="Indicadores principales">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={card.onClick}
                className="soft-card-shadow group flex flex-col justify-between rounded-3xl bg-white p-4 text-left transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_22px_48px_-22px_rgba(17,17,17,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2 sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${card.iconBg} ${card.iconColor}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="mt-1 h-4 w-4 shrink-0 text-[#5B616E]/45 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#F45B35]"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-4">
                  <p className="text-xs font-medium text-[#5B616E]">
                    {card.label}
                  </p>
                  {loading ? (
                    <div className="mt-2 space-y-2" aria-hidden="true">
                      <div className="h-7 w-16 animate-pulse rounded-lg bg-slate-100" />
                      <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
                    </div>
                  ) : (
                    <>
                      <p className="mt-1 font-display text-2xl font-bold tracking-tight text-[#111111] tabular-nums sm:text-3xl">
                        {card.value}
                      </p>
                      <p className="mt-1 truncate text-[11px] text-[#5B616E]">
                        {card.hint}
                      </p>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Activity: Last 5 Leads */}
      <section
        aria-labelledby="recent-activity-heading"
        className="soft-card-shadow overflow-hidden rounded-3xl bg-white"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-7 sm:py-5">
          <div className="min-w-0">
            <h3
              id="recent-activity-heading"
              className="font-display text-base font-bold text-[#111111]"
            >
              Actividad reciente
            </h3>
            <p className="mt-0.5 text-xs text-[#5B616E]">
              Últimas 5 solicitudes recibidas
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('leads')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F6F7F8] px-3.5 py-2 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white whitespace-nowrap"
          >
            Ver todos
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {loading ? (
          <div className="divide-y divide-slate-100 px-5 py-2 sm:px-7">
            {[0, 1, 2].map((row) => (
              <div
                key={row}
                className="flex items-center justify-between gap-4 py-4"
                aria-hidden="true"
              >
                <div className="space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
                </div>
                <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
              </div>
            ))}
          </div>
        ) : metrics.recentLeads.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDEFE4] text-[#F45B35]">
              <Inbox className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-4 font-display text-sm font-bold text-[#111111]">
              Aún no hay solicitudes registradas
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#5B616E]">
              Cuando un estudiante o profesor complete el formulario público,
              aparecerá aquí al instante.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#F45B35]"
            >
              Ir a solicitudes
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F6F7F8] text-xs font-semibold text-[#5B616E]">
                <tr>
                  <th className="px-5 py-3 sm:px-7">Nombre</th>
                  <th className="px-4 py-3 whitespace-nowrap">Tipo</th>
                  <th className="px-4 py-3 whitespace-nowrap">Fecha</th>
                  <th className="px-5 py-3 text-right whitespace-nowrap sm:px-7">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.recentLeads.map((lead) => {
                  const statusMeta = getLeadStatusMeta(lead.status);
                  return (
                    <tr
                      key={lead.id}
                      onClick={() => onNavigate('leads')}
                      className="cursor-pointer transition-colors hover:bg-[#F6F7F8]/70"
                    >
                      <td className="px-5 py-3.5 font-semibold text-[#111111] whitespace-nowrap sm:px-7">
                        {lead.full_name}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#5B616E] whitespace-nowrap">
                        {getLeadTypeLabel(lead.type)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#5B616E] tabular-nums whitespace-nowrap">
                        {formatShortDate(lead.created_at)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap sm:px-7">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Quick Access / Module Status Cards */}
      <section aria-labelledby="quick-access-heading">
        <div className="mb-3 flex items-center justify-between px-1">
          <h3
            id="quick-access-heading"
            className="font-display text-base font-bold text-[#111111]"
          >
            Accesos rápidos
          </h3>
          <span className="text-xs font-medium text-[#5B616E]">
            Módulos del panel
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          {ADMIN_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="soft-card-shadow group flex items-start gap-4 rounded-3xl bg-white p-5 text-left transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_22px_48px_-22px_rgba(17,17,17,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2"
              >
                <span
                  className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${mod.iconBg} ${mod.iconColor}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#111111]">
                      {mod.name}
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${getModuleStatusBadgeClass(mod.status)}`}
                    >
                      {mod.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5B616E]">
                    {mod.description}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#F45B35] transition-transform duration-200 group-hover:translate-x-0.5">
                    Abrir módulo
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
