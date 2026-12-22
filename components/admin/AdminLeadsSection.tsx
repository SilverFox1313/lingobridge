'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  Inbox,
  Mail,
  MessageCircle,
  RefreshCw,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Lead, LeadStatus, LeadType } from '@/types/database';
import {
  LEAD_STATUS_OPTIONS,
  formatCurrency,
  formatShortDate,
  getLeadStatusMeta,
  getLeadTypeLabel,
} from '@/components/admin/adminTypes';
import { LeadDetailDrawer } from '@/components/admin/LeadDetailDrawer';
import { LeadConvertModal } from '@/components/admin/LeadConvertModal';

type TypeFilter = 'all' | LeadType;
type StatusFilter = 'all' | LeadStatus;

interface ToastMessage {
  id: number;
  kind: 'success' | 'error';
  text: string;
}

function getFriendlyLeadsError(message?: string): string {
  const normalized = (message ?? '').toLowerCase();
  if (
    normalized.includes('relation') ||
    normalized.includes('does not exist') ||
    normalized.includes('schema cache')
  ) {
    return 'No se encontró la tabla public.leads en Supabase.';
  }
  if (
    normalized.includes('permission') ||
    normalized.includes('row-level security') ||
    normalized.includes('policy') ||
    normalized.includes('jwt')
  ) {
    return 'Sin permisos para leer o editar leads. Verifica las políticas RLS de admin.';
  }
  return 'No se pudieron cargar las solicitudes desde Supabase.';
}

export function AdminLeadsSection() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [convertLeadId, setConvertLeadId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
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
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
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

    async function loadLeads() {
      const { data, error, status, statusText } = await client
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (!active) return;

      if (process.env.NODE_ENV !== 'production') {
        console.info('[AdminLeadsSection] leads query result:', {
          httpStatus: status,
          httpStatusText: statusText,
          count: data?.length ?? 0,
          data,
          error: error
            ? {
                code: error.code,
                message: error.message,
                details: error.details,
                hint: error.hint,
              }
            : null,
        });
      }

      if (error) {
        setErrorMsg(getFriendlyLeadsError(error.message));
        setLeads([]);
      } else {
        setErrorMsg(null);
        setLeads(data ?? []);
      }
      setLoading(false);
    }

    void loadLeads();

    return () => {
      active = false;
    };
  }, [refreshTick]);

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (typeFilter !== 'all' && lead.type !== typeFilter) return false;
      if (statusFilter !== 'all') {
        const rawStatus = String(lead.status);
        if (statusFilter === 'new') {
          if (rawStatus !== 'new' && rawStatus !== 'pending') return false;
        } else if (statusFilter === 'approved') {
          if (rawStatus !== 'approved' && rawStatus !== 'converted') return false;
        } else if (rawStatus !== statusFilter) {
          return false;
        }
      }
      if (debouncedSearch) {
        const haystack = [
          lead.full_name,
          lead.email,
          lead.phone ?? '',
          lead.english_level ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(debouncedSearch)) return false;
      }
      return true;
    });
  }, [leads, typeFilter, statusFilter, debouncedSearch]);

  const selectedLead = useMemo(
    () => leads.find((item) => item.id === selectedLeadId) ?? null,
    [leads, selectedLeadId]
  );

  const convertLead = useMemo(
    () => leads.find((item) => item.id === convertLeadId) ?? null,
    [leads, convertLeadId]
  );

  const hasActiveFilters =
    searchInput.trim() !== '' || typeFilter !== 'all' || statusFilter !== 'all';

  function handleRefresh() {
    if (!isSupabaseConfigured || loading) return;
    setLoading(true);
    setErrorMsg(null);
    setRefreshTick((prev) => prev + 1);
  }

  function handleClearFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setTypeFilter('all');
    setStatusFilter('all');
  }

  async function handleCopy(value: string, key: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
        copyTimerRef.current = null;
      }, 1800);
      showToast('success', label);
    } catch {
      showToast('error', 'No se pudo copiar al portapapeles.');
    }
  }

  async function handleStatusChange(leadId: string, nextStatus: LeadStatus) {
    if (!supabase) {
      showToast('error', 'Supabase no está configurado.');
      return;
    }

    const previousLead = leads.find((item) => item.id === leadId);
    if (!previousLead || previousLead.status === nextStatus) return;

    const previousStatus = previousLead.status;

    // Optimistic update for instant feedback
    setUpdatingId(leadId);
    setLeads((prev) =>
      prev.map((item) =>
        item.id === leadId ? { ...item, status: nextStatus } : item
      )
    );

    const { error } = await supabase
      .from('leads')
      .update({ status: nextStatus })
      .eq('id', leadId);

    setUpdatingId(null);

    if (error) {
      // Rollback on failure
      setLeads((prev) =>
        prev.map((item) =>
          item.id === leadId ? { ...item, status: previousStatus } : item
        )
      );
      showToast(
        'error',
        'No se pudo actualizar el estado. Se restauró el valor anterior.'
      );
      return;
    }

    const nextLabel = getLeadStatusMeta(nextStatus).label;
    showToast('success', `Estado actualizado a "${nextLabel}".`);
  }

  function handleConverted(leadId: string, message: string) {
    setLeads((prev) =>
      prev.map((item) =>
        item.id === leadId ? { ...item, status: 'approved' } : item
      )
    );
    showToast('success', message);
  }

  return (
    <div className="space-y-5">
      {/* Header / Filters Card */}
      <section className="soft-card-shadow rounded-3xl bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111111]">
              Solicitudes recibidas
            </h2>
            <p className="mt-0.5 text-xs text-[#5B616E]">
              Gestiona leads de estudiantes y postulaciones docentes desde
              Supabase.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={!isSupabaseConfigured || loading}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#F6F7F8] px-4 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white disabled:cursor-not-allowed disabled:opacity-60 sm:self-center"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {loading ? 'Actualizando...' : 'Refrescar'}
          </button>
        </div>

        {/* Search + Filter controls */}
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B616E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Buscar por nombre, correo o WhatsApp..."
              aria-label="Buscar leads por nombre, correo o teléfono"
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

          <div className="grid grid-cols-2 gap-3 md:col-span-6">
            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as TypeFilter)
              }
              aria-label="Filtrar por tipo"
              className="h-11 w-full rounded-full border border-slate-200 bg-[#F6F7F8]/60 px-4 text-xs font-semibold text-[#111111] outline-none transition-colors focus:border-[#F45B35] focus:bg-white focus:ring-2 focus:ring-[#F45B35]/20 sm:text-sm"
            >
              <option value="all">Tipo: Todos</option>
              <option value="student">Estudiante</option>
              <option value="teacher">Profesor</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              aria-label="Filtrar por estado"
              className="h-11 w-full rounded-full border border-slate-200 bg-[#F6F7F8]/60 px-4 text-xs font-semibold text-[#111111] outline-none transition-colors focus:border-[#F45B35] focus:bg-white focus:ring-2 focus:ring-[#F45B35]/20 sm:text-sm"
            >
              <option value="all">Estado: Todos</option>
              {LEAD_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Result counter & clear filters */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B616E]">
          <span className="tabular-nums">
            {loading
              ? 'Consultando solicitudes...'
              : `Mostrando ${filteredLeads.length} de ${leads.length} ${
                  leads.length === 1 ? 'solicitud' : 'solicitudes'
                }`}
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
            variables de entorno para consultar y gestionar solicitudes reales.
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

      {/* Results container */}
      {loading ? (
        <div className="soft-card-shadow divide-y divide-slate-100 rounded-3xl bg-white px-5 py-2 sm:px-6">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 py-4"
              aria-hidden="true"
            >
              <div className="space-y-2">
                <div className="h-4 w-40 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-56 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-8 w-24 animate-pulse rounded-full bg-slate-100" />
                <div className="h-8 w-8 animate-pulse rounded-full bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="soft-card-shadow flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDEFE4] text-[#F45B35]">
            <Inbox className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-4 font-display text-base font-bold text-[#111111]">
            {hasActiveFilters
              ? 'No hay solicitudes que coincidan'
              : 'Aún no hay solicitudes registradas'}
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#5B616E]">
            {hasActiveFilters
              ? 'Prueba ajustando el texto de búsqueda o cambiando los filtros de tipo y estado.'
              : 'Cuando recibas nuevos leads desde la landing, aparecerán aquí listos para gestionar.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-[#111111] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#F45B35]"
            >
              Mostrar todas las solicitudes
            </button>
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
                    <th className="px-5 py-3.5">Nombre</th>
                    <th className="px-4 py-3.5">Contacto</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Tipo</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">
                      Nivel / Tarifa
                    </th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Fecha</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Estado</th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.map((lead) => {
                    const statusMeta = getLeadStatusMeta(lead.status);
                    const isTeacher = lead.type === 'teacher';
                    const isUpdating = updatingId === lead.id;
                    const emailKey = `row-email-${lead.id}`;

                    return (
                      <tr
                        key={lead.id}
                        className="transition-colors hover:bg-[#F6F7F8]/60"
                      >
                        <td className="px-5 py-4 align-middle">
                          <button
                            type="button"
                            onClick={() => setSelectedLeadId(lead.id)}
                            className="text-left font-semibold text-[#111111] transition-colors hover:text-[#F45B35]"
                          >
                            {lead.full_name}
                          </button>
                        </td>

                        <td className="px-4 py-4 align-middle">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-xs text-[#3F444E]">
                              <Mail
                                className="h-3.5 w-3.5 shrink-0 text-[#5B616E]"
                                aria-hidden="true"
                              />
                              <span className="max-w-[200px] truncate">
                                {lead.email}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(
                                    lead.email,
                                    emailKey,
                                    'Correo copiado'
                                  )
                                }
                                aria-label={`Copiar correo de ${lead.full_name}`}
                                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[#5B616E] hover:bg-slate-200/70 hover:text-[#111111]"
                              >
                                {copiedKey === emailKey ? (
                                  <Check
                                    className="h-3 w-3 text-emerald-600"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Copy
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            </div>
                            {lead.phone && (
                              <div className="flex items-center gap-1.5 text-xs text-[#5B616E] tabular-nums">
                                <MessageCircle
                                  className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                                  aria-hidden="true"
                                />
                                <span className="whitespace-nowrap">
                                  {lead.phone}
                                </span>
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-4 align-middle whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              isTeacher
                                ? 'bg-indigo-50 text-[#252263]'
                                : 'bg-[#C8F34A]/65 text-[#111111]'
                            }`}
                          >
                            {getLeadTypeLabel(lead.type)}
                          </span>
                        </td>

                        <td className="px-4 py-4 align-middle text-xs text-[#3F444E] whitespace-nowrap">
                          {isTeacher
                            ? lead.desired_rate !== null
                              ? `${formatCurrency(Number(lead.desired_rate))}/h`
                              : lead.english_level || '—'
                            : lead.english_level || '—'}
                        </td>

                        <td className="px-4 py-4 align-middle text-xs text-[#5B616E] tabular-nums whitespace-nowrap">
                          {formatShortDate(lead.created_at)}
                        </td>

                        <td className="px-4 py-4 align-middle whitespace-nowrap">
                          <select
                            value={lead.status}
                            disabled={isUpdating}
                            aria-label={`Cambiar estado de ${lead.full_name}`}
                            onChange={(event) =>
                              handleStatusChange(
                                lead.id,
                                event.target.value as LeadStatus
                              )
                            }
                            className={`h-8 rounded-full border px-3 text-[11px] font-bold outline-none transition-colors focus:ring-2 disabled:opacity-60 ${statusMeta.selectClass}`}
                          >
                            {LEAD_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-5 py-4 align-middle text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedLeadId(lead.id)}
                              title="Ver detalle"
                              aria-label={`Ver detalle de ${lead.full_name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F6F7F8] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConvertLeadId(lead.id)}
                              title="Convertir a perfil"
                              aria-label={`Convertir a perfil a ${lead.full_name}`}
                              className="inline-flex h-8 items-center gap-1 rounded-full bg-[#FDEFE4] px-3 text-[11px] font-bold text-[#F45B35] transition-colors hover:bg-[#F45B35] hover:text-white"
                            >
                              <UserPlus
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span className="hidden xl:inline">
                                Convertir
                              </span>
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
            {filteredLeads.map((lead) => {
              const statusMeta = getLeadStatusMeta(lead.status);
              const isTeacher = lead.type === 'teacher';
              const isUpdating = updatingId === lead.id;

              return (
                <article
                  key={lead.id}
                  className="soft-card-shadow rounded-3xl bg-white p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedLeadId(lead.id)}
                        className="truncate text-left font-display text-sm font-bold text-[#111111]"
                      >
                        {lead.full_name}
                      </button>
                      <p className="mt-0.5 text-[11px] text-[#5B616E] tabular-nums">
                        {formatShortDate(lead.created_at)}
                        {lead.english_level ? ` · ${lead.english_level}` : ''}
                        {isTeacher && lead.desired_rate !== null
                          ? ` · ${formatCurrency(Number(lead.desired_rate))}/h`
                          : ''}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isTeacher
                          ? 'bg-indigo-50 text-[#252263]'
                          : 'bg-[#C8F34A]/65 text-[#111111]'
                      }`}
                    >
                      {getLeadTypeLabel(lead.type)}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#3F444E]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Mail
                        className="h-3.5 w-3.5 shrink-0 text-[#5B616E]"
                        aria-hidden="true"
                      />
                      <span className="truncate">{lead.email}</span>
                    </div>
                    {lead.phone && (
                      <div className="flex items-center gap-2 min-w-0 tabular-nums">
                        <MessageCircle
                          className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                        <span className="truncate">{lead.phone}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <select
                      value={lead.status}
                      disabled={isUpdating}
                      aria-label={`Cambiar estado de ${lead.full_name}`}
                      onChange={(event) =>
                        handleStatusChange(
                          lead.id,
                          event.target.value as LeadStatus
                        )
                      }
                      className={`h-8 rounded-full border px-3 text-[11px] font-bold outline-none focus:ring-2 disabled:opacity-60 ${statusMeta.selectClass}`}
                    >
                      {LEAD_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedLeadId(lead.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[#F6F7F8] px-3 text-[11px] font-semibold text-[#111111]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Detalle
                      </button>
                      <button
                        type="button"
                        onClick={() => setConvertLeadId(lead.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[#FDEFE4] px-3 text-[11px] font-bold text-[#F45B35]"
                      >
                        <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                        Convertir
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Detail Slide-over Drawer */}
      <LeadDetailDrawer
        lead={selectedLead}
        updatingStatus={selectedLead ? updatingId === selectedLead.id : false}
        copiedKey={copiedKey}
        onClose={() => setSelectedLeadId(null)}
        onCopy={handleCopy}
        onStatusChange={handleStatusChange}
        onRequestConvert={(lead) => {
          setSelectedLeadId(null);
          setConvertLeadId(lead.id);
        }}
      />

      {/* Safe Conversion Modal */}
      <LeadConvertModal
        lead={convertLead}
        onClose={() => setConvertLeadId(null)}
        onConverted={handleConverted}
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
