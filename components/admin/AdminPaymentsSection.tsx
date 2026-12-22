'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Download,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Wallet,
  X,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Payment, PaymentStatus, PaymentType, Profile } from '@/types/database';
import {
  PAYMENT_STATUS_OPTIONS,
  computeMonthlyPaymentStats,
  formatCurrency,
  formatMonthLabel,
  formatShortDate,
  getCurrentMonthKey,
  getPaymentStatusMeta,
  getPaymentTypeMeta,
} from '@/components/admin/adminTypes';
import { PaymentFormModal } from '@/components/admin/PaymentFormModal';

type TypeTab = 'all' | PaymentType;
type StatusFilter = 'all' | PaymentStatus;

interface ToastMessage {
  id: number;
  kind: 'success' | 'error';
  text: string;
}

function getFriendlyPaymentsError(message?: string): string {
  const normalized = (message ?? '').toLowerCase();
  if (
    normalized.includes('relation') ||
    normalized.includes('does not exist') ||
    normalized.includes('schema cache')
  ) {
    return 'No se encontró la tabla public.payments en Supabase.';
  }
  if (
    normalized.includes('permission') ||
    normalized.includes('row-level security') ||
    normalized.includes('policy') ||
    normalized.includes('jwt')
  ) {
    return 'Sin permisos para leer o editar pagos. Revisa las políticas RLS de admin.';
  }
  return 'No se pudieron cargar los movimientos desde Supabase.';
}

function escapeCsvCell(raw: string | number): string {
  const str = String(raw);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function AdminPaymentsSection() {
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getCurrentMonthKey()
  );
  const [payments, setPayments] = useState<Payment[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [studentPlans, setStudentPlans] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [typeTab, setTypeTab] = useState<TypeTab>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [markingId, setMarkingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const toastCounterRef = useRef<number>(0);

  function showToast(kind: ToastMessage['kind'], text: string) {
    toastCounterRef.current += 1;
    const id = toastCounterRef.current;
    setToast({ id, kind, text });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
      toastTimerRef.current = null;
    }, 3400);
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim().toLowerCase());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    const client = supabase;
    const monthKey = selectedMonth || getCurrentMonthKey();

    async function loadPaymentsData() {
      const [paymentsRes, profilesRes, assignmentsRes] = await Promise.all([
        client
          .from('payments')
          .select('*')
          .ilike('billing_month', `${monthKey}%`)
          .order('created_at', { ascending: false }),
        client
          .from('profiles')
          .select('*')
          .order('full_name', { ascending: true }),
        client
          .from('assignments')
          .select('student_id, package_name, status, created_at')
          .order('created_at', { ascending: false }),
      ]);

      if (!active) return;

      if (paymentsRes.error) {
        setErrorMsg(getFriendlyPaymentsError(paymentsRes.error.message));
        setPayments([]);
      } else {
        setErrorMsg(null);
        setPayments(paymentsRes.data ?? []);
      }

      if (!profilesRes.error && profilesRes.data) {
        setProfiles(profilesRes.data);
      }

      if (!assignmentsRes.error && assignmentsRes.data) {
        const planMap: Record<string, string> = {};
        const activeAssigned = new Set<string>();
        for (const row of assignmentsRes.data) {
          if (row.status === 'active' && !activeAssigned.has(row.student_id)) {
            planMap[row.student_id] = row.package_name;
            activeAssigned.add(row.student_id);
          } else if (!planMap[row.student_id]) {
            planMap[row.student_id] = row.package_name;
          }
        }
        setStudentPlans(planMap);
      }

      setLoading(false);
    }

    void loadPaymentsData();

    return () => {
      active = false;
    };
  }, [selectedMonth, refreshTick]);

  const profilesById = useMemo(() => {
    const map: Record<string, Profile> = {};
    for (const p of profiles) {
      map[p.id] = p;
    }
    return map;
  }, [profiles]);

  const stats = useMemo(
    () => computeMonthlyPaymentStats(payments),
    [payments]
  );

  const tabCounts = useMemo(() => {
    let income = 0;
    let payout = 0;
    for (const row of payments) {
      if (row.type === 'student_income') income += 1;
      else payout += 1;
    }
    return { all: payments.length, student_income: income, teacher_payout: payout };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    return payments.filter((row) => {
      if (typeTab !== 'all' && row.type !== typeTab) return false;
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;
      if (debouncedSearch) {
        const person = profilesById[row.user_id];
        const plan = studentPlans[row.user_id] ?? '';
        const haystack = [
          person?.full_name ?? '',
          person?.email ?? '',
          plan,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(debouncedSearch)) return false;
      }
      return true;
    });
  }, [payments, profilesById, studentPlans, typeTab, statusFilter, debouncedSearch]);

  const editingPayment = useMemo(
    () => payments.find((item) => item.id === editingId) ?? null,
    [payments, editingId]
  );

  const hasActiveFilters =
    typeTab !== 'all' || statusFilter !== 'all' || searchInput.trim() !== '';

  function handleMonthChange(nextMonth: string) {
    if (!nextMonth || nextMonth === selectedMonth) return;
    setLoading(isSupabaseConfigured);
    setErrorMsg(null);
    setSelectedMonth(nextMonth);
  }

  function handleRefresh() {
    if (!isSupabaseConfigured || loading) return;
    setLoading(true);
    setErrorMsg(null);
    setRefreshTick((prev) => prev + 1);
  }

  function handleClearFilters() {
    setTypeTab('all');
    setStatusFilter('all');
    setSearchInput('');
    setDebouncedSearch('');
  }

  function openCreateModal() {
    setEditingId(null);
    setModalOpen(true);
  }

  function openEditModal(target: Payment) {
    setEditingId(target.id);
    setModalOpen(true);
  }

  async function handleMarkAsPaid(target: Payment) {
    if (!supabase || target.status === 'paid') return;

    const previousPaidAt = target.paid_at;
    const nowIso = new Date().toISOString();

    // Optimistic update
    setMarkingId(target.id);
    setPayments((prev) =>
      prev.map((item) =>
        item.id === target.id
          ? { ...item, status: 'paid', paid_at: nowIso }
          : item
      )
    );

    const { error } = await supabase
      .from('payments')
      .update({ status: 'paid', paid_at: nowIso })
      .eq('id', target.id);

    setMarkingId(null);

    if (error) {
      setPayments((prev) =>
        prev.map((item) =>
          item.id === target.id
            ? { ...item, status: 'pending', paid_at: previousPaidAt }
            : item
        )
      );
      showToast(
        'error',
        'No se pudo marcar como pagado. Se restauró el estado anterior.'
      );
      return;
    }

    const name = profilesById[target.user_id]?.full_name ?? 'el perfil';
    showToast('success', `Movimiento de ${name} marcado como pagado.`);
  }

  function handleSaved(saved: Payment, mode: 'create' | 'edit') {
    const savedMonth = saved.billing_month.slice(0, 7);
    if (mode === 'create') {
      if (savedMonth === selectedMonth) {
        setPayments((prev) => [saved, ...prev]);
      }
      showToast(
        'success',
        savedMonth === selectedMonth
          ? 'Movimiento registrado correctamente.'
          : `Movimiento registrado en ${formatMonthLabel(savedMonth)}.`
      );
    } else {
      if (savedMonth !== selectedMonth) {
        setPayments((prev) => prev.filter((item) => item.id !== saved.id));
      } else {
        setPayments((prev) =>
          prev.map((item) => (item.id === saved.id ? saved : item))
        );
      }
      showToast('success', 'Movimiento actualizado correctamente.');
    }
  }

  function handleExportCsv() {
    if (filteredPayments.length === 0) {
      showToast('error', 'No hay movimientos para exportar en este filtro.');
      return;
    }

    const headers = [
      'Fecha',
      'Mes contable',
      'Tipo',
      'Persona',
      'Plan / Asignación',
      'Monto (USD)',
      'Estado',
      'Pagado el',
    ];

    const lines = [headers.map(escapeCsvCell).join(',')];

    for (const row of filteredPayments) {
      const person = profilesById[row.user_id];
      const typeLabel = getPaymentTypeMeta(row.type).shortLabel;
      const statusLabel = getPaymentStatusMeta(row.status).label;
      const plan =
        row.type === 'student_income' ? studentPlans[row.user_id] ?? '' : '';

      lines.push(
        [
          formatShortDate(row.paid_at ?? row.created_at),
          row.billing_month,
          typeLabel,
          person?.full_name ?? row.user_id,
          plan,
          Number(row.amount).toFixed(2),
          statusLabel,
          row.paid_at ? formatShortDate(row.paid_at) : '',
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    }

    const blob = new Blob([lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lingobridge-pagos-${selectedMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('success', `CSV exportado (${filteredPayments.length} filas).`);
  }

  const tabs: Array<{ id: TypeTab; label: string; count: number }> = [
    { id: 'all', label: 'Todos', count: tabCounts.all },
    {
      id: 'student_income',
      label: 'Cobros de estudiantes',
      count: tabCounts.student_income,
    },
    {
      id: 'teacher_payout',
      label: 'Pagos a profesores',
      count: tabCounts.teacher_payout,
    },
  ];

  const kpiCards = [
    {
      id: 'income',
      label: 'Cobros a estudiantes',
      value: formatCurrency(stats.incomeTotal),
      hint: `Cobrado ${formatCurrency(stats.incomePaid)} · Pend. ${formatCurrency(stats.incomePending)}`,
      icon: ArrowDownLeft,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-700',
    },
    {
      id: 'payout',
      label: 'Pagos a profesores',
      value: formatCurrency(stats.payoutTotal),
      hint: `Pagado ${formatCurrency(stats.payoutPaid)} · Pend. ${formatCurrency(stats.payoutPending)}`,
      icon: ArrowUpRight,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-[#252263]',
    },
    {
      id: 'net',
      label: 'Balance neto',
      value: formatCurrency(stats.netBalance),
      hint: formatMonthLabel(selectedMonth),
      icon: Wallet,
      iconBg: stats.netBalance < 0 ? 'bg-red-50' : 'bg-[#C8F34A]/55',
      iconColor: stats.netBalance < 0 ? 'text-red-600' : 'text-[#111111]',
    },
    {
      id: 'open',
      label: 'Pendiente abierto',
      value: formatCurrency(stats.pendingAmount),
      hint:
        stats.pendingCount === 1
          ? '1 movimiento pendiente'
          : `${stats.pendingCount} movimientos pendientes`,
      icon: Clock,
      iconBg: 'bg-[#FDEFE4]',
      iconColor: 'text-[#F45B35]',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header Controls */}
      <section className="soft-card-shadow rounded-3xl bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111111]">
              Ingresos y pagos
            </h2>
            <p className="mt-0.5 text-xs text-[#5B616E]">
              Balance mensual de cobros a estudiantes y pagos docentes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="month"
              value={selectedMonth}
              aria-label="Seleccionar mes y año"
              onChange={(event) => handleMonthChange(event.target.value)}
              className="h-10 rounded-full border border-slate-200 bg-[#F6F7F8]/80 px-4 text-xs font-semibold text-[#111111] outline-none focus:border-[#F45B35] focus:bg-white focus:ring-2 focus:ring-[#F45B35]/20"
            />

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredPayments.length === 0}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#F6F7F8] px-4 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Exportar CSV
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={!isSupabaseConfigured || loading}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#F6F7F8] px-4 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refrescar
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              disabled={!isSupabaseConfigured}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#F45B35] px-4 text-xs font-bold text-white shadow-[0_12px_24px_-10px_rgba(244,91,53,0.55)] transition-colors hover:bg-[#DF4924] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Registrar movimiento
            </button>
          </div>
        </div>
      </section>

      {/* Monthly Balance KPIs */}
      <section aria-label="Resumen financiero del mes">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="soft-card-shadow flex flex-col justify-between rounded-3xl bg-white p-4 sm:p-5"
              >
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${card.iconBg} ${card.iconColor}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="mt-4">
                  <p className="text-xs font-medium text-[#5B616E]">
                    {card.label}
                  </p>
                  {loading ? (
                    <div className="mt-2 space-y-2" aria-hidden="true">
                      <div className="h-7 w-20 animate-pulse rounded-lg bg-slate-100" />
                      <div className="h-3 w-28 animate-pulse rounded bg-slate-100" />
                    </div>
                  ) : (
                    <>
                      <p className="mt-1 font-display text-xl font-bold tracking-tight text-[#111111] tabular-nums sm:text-2xl">
                        {errorMsg ? '—' : card.value}
                      </p>
                      <p className="mt-1 truncate text-[11px] text-[#5B616E]">
                        {errorMsg ? 'Sin datos' : card.hint}
                      </p>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Discrete notices */}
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
            Supabase aún no está configurado en este entorno. Conecta las
            variables de entorno para consultar y registrar pagos reales.
          </p>
        </div>
      )}

      {isSupabaseConfigured && errorMsg && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-[#F45B35]/20 bg-[#FDEFE4]/70 px-4 py-3 text-xs leading-relaxed text-[#3F444E]"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#F45B35]"
            aria-hidden="true"
          />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* Tabs + Search + Status Filters */}
      <section className="soft-card-shadow rounded-3xl bg-white p-5 sm:p-6">
        <div
          role="tablist"
          aria-label="Filtrar movimientos por tipo"
          className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl bg-[#F6F7F8] p-1.5"
        >
          {tabs.map((tab) => {
            const active = typeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTypeTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#111111] text-white shadow-sm'
                    : 'text-[#5B616E] hover:text-[#111111]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    active
                      ? 'bg-[#C8F34A] text-[#111111]'
                      : 'bg-white text-[#5B616E]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B616E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Buscar por nombre de perfil o plan..."
              aria-label="Buscar movimientos por perfil o asignación"
              className="h-11 w-full rounded-full border border-slate-200 bg-[#F6F7F8]/60 pl-10 pr-9 text-sm text-[#111111] placeholder:text-[#5B616E]/80 outline-none transition-colors focus:border-[#F45B35] focus:bg-white focus:ring-2 focus:ring-[#F45B35]/20"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                }}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#5B616E] hover:bg-slate-200/70 hover:text-[#111111]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="md:col-span-4">
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              aria-label="Filtrar movimientos por estado"
              className="h-11 w-full rounded-full border border-slate-200 bg-[#F6F7F8]/60 px-4 text-xs font-semibold text-[#111111] outline-none transition-colors focus:border-[#F45B35] focus:bg-white focus:ring-2 focus:ring-[#F45B35]/20 sm:text-sm"
            >
              <option value="all">Estado: Todos</option>
              {PAYMENT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B616E]">
          <span className="tabular-nums">
            {loading
              ? 'Consultando movimientos...'
              : `Mostrando ${filteredPayments.length} de ${payments.length} ${
                  payments.length === 1 ? 'movimiento' : 'movimientos'
                } en ${formatMonthLabel(selectedMonth)}`}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="font-semibold text-[#F45B35] transition-colors hover:text-[#DF4924]"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </section>

      {/* Movements list */}
      {loading ? (
        <div className="soft-card-shadow divide-y divide-slate-100 rounded-3xl bg-white px-5 py-2 sm:px-6">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 py-4"
              aria-hidden="true"
            >
              <div className="space-y-2">
                <div className="h-4 w-40 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-52 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="h-8 w-24 animate-pulse rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="soft-card-shadow flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Wallet className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-4 font-display text-base font-bold text-[#111111]">
            {hasActiveFilters
              ? 'No hay movimientos que coincidan'
              : `Sin movimientos en ${formatMonthLabel(selectedMonth)}`}
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#5B616E]">
            {hasActiveFilters
              ? 'Prueba cambiando de pestaña, estado o texto de búsqueda.'
              : 'Registra un cobro de estudiante o pago a profesor para comenzar a seguir tu balance.'}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-[#111111] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#F45B35]"
            >
              Mostrar todos los movimientos
            </button>
          ) : (
            isSupabaseConfigured && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#F45B35] px-4 text-xs font-bold text-white transition-colors hover:bg-[#DF4924]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Registrar movimiento
              </button>
            )
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="soft-card-shadow hidden overflow-hidden rounded-3xl bg-white md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F6F7F8] text-xs font-semibold text-[#5B616E]">
                  <tr>
                    <th className="px-5 py-3.5 whitespace-nowrap">Fecha</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Tipo</th>
                    <th className="px-4 py-3.5">Persona / Asignación</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Monto</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Estado</th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.map((row) => {
                    const person = profilesById[row.user_id];
                    const typeMeta = getPaymentTypeMeta(row.type);
                    const statusMeta = getPaymentStatusMeta(row.status);
                    const plan =
                      row.type === 'student_income'
                        ? studentPlans[row.user_id]
                        : undefined;
                    const isMarking = markingId === row.id;

                    return (
                      <tr
                        key={row.id}
                        className="transition-colors hover:bg-[#F6F7F8]/60"
                      >
                        <td className="px-5 py-4 align-middle text-xs text-[#5B616E] tabular-nums whitespace-nowrap">
                          {formatShortDate(row.paid_at ?? row.created_at)}
                        </td>
                        <td className="px-4 py-4 align-middle whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${typeMeta.badgeClass}`}
                          >
                            {typeMeta.shortLabel}
                          </span>
                        </td>
                        <td className="px-4 py-4 align-middle">
                          <p className="font-semibold text-[#111111] whitespace-nowrap">
                            {person?.full_name ?? 'Perfil'}
                          </p>
                          {plan && (
                            <p className="text-[11px] text-[#5B616E] whitespace-nowrap">
                              {plan}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-4 align-middle font-display text-sm font-bold text-[#111111] tabular-nums whitespace-nowrap">
                          {formatCurrency(Number(row.amount))}
                        </td>
                        <td className="px-4 py-4 align-middle whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 align-middle text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {row.status === 'pending' && (
                              <button
                                type="button"
                                disabled={isMarking}
                                onClick={() => handleMarkAsPaid(row)}
                                className="inline-flex h-8 items-center gap-1 rounded-full bg-[#C8F34A] px-3 text-[11px] font-bold text-[#111111] transition-colors hover:bg-[#b8e539] disabled:opacity-60"
                              >
                                <CheckCircle2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                Marcar pagado
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditModal(row)}
                              className="inline-flex h-8 items-center gap-1 rounded-full bg-[#F6F7F8] px-3 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Editar
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Compact Cards */}
          <div className="space-y-3 md:hidden">
            {filteredPayments.map((row) => {
              const person = profilesById[row.user_id];
              const typeMeta = getPaymentTypeMeta(row.type);
              const statusMeta = getPaymentStatusMeta(row.status);
              const plan =
                row.type === 'student_income'
                  ? studentPlans[row.user_id]
                  : undefined;
              const isMarking = markingId === row.id;

              return (
                <article
                  key={row.id}
                  className="soft-card-shadow rounded-3xl bg-white p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[#111111]">
                        {person?.full_name ?? 'Perfil'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5B616E] tabular-nums">
                        {formatShortDate(row.paid_at ?? row.created_at)}
                        {plan ? ` · ${plan}` : ''}
                      </p>
                    </div>
                    <p className="shrink-0 font-display text-sm font-bold text-[#111111] tabular-nums">
                      {formatCurrency(Number(row.amount))}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${typeMeta.badgeClass}`}
                    >
                      {typeMeta.shortLabel}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    {row.status === 'pending' && (
                      <button
                        type="button"
                        disabled={isMarking}
                        onClick={() => handleMarkAsPaid(row)}
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[#C8F34A] px-3 text-[11px] font-bold text-[#111111] disabled:opacity-60"
                      >
                        <CheckCircle2
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Marcar pagado
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditModal(row)}
                      className="inline-flex h-8 items-center gap-1 rounded-full bg-[#F6F7F8] px-3 text-xs font-semibold text-[#111111]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Editar
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Create / Edit Modal */}
      <PaymentFormModal
        open={modalOpen}
        editingPayment={editingPayment}
        defaultMonth={selectedMonth}
        profiles={profiles}
        studentPlans={studentPlans}
        onClose={() => {
          setModalOpen(false);
          setEditingId(null);
        }}
        onSaved={handleSaved}
        onError={(msg) => showToast('error', msg)}
      />

      {/* Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-[70] flex max-w-sm items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-semibold shadow-[0_18px_40px_-14px_rgba(17,17,17,0.3)] ${
            toast.kind === 'success'
              ? 'bg-[#111111] text-white'
              : 'bg-red-600 text-white'
          }`}
        >
          {toast.kind === 'success' ? (
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-[#C8F34A]"
              aria-hidden="true"
            />
          ) : (
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-white"
              aria-hidden="true"
            />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
