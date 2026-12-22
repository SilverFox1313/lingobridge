'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CalendarRange,
  CheckCircle2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Assignment, AssignmentStatus, Profile } from '@/types/database';
import {
  ASSIGNMENT_STATUS_OPTIONS,
  formatCurrency,
  getAssignmentStatusMeta,
} from '@/components/admin/adminTypes';
import { AssignmentFormModal } from '@/components/admin/AssignmentFormModal';

type StatusFilter = 'all' | AssignmentStatus;

interface ToastMessage {
  id: number;
  kind: 'success' | 'error';
  text: string;
}

function getFriendlyAssignmentsError(message?: string): string {
  const normalized = (message ?? '').toLowerCase();
  if (
    normalized.includes('relation') ||
    normalized.includes('does not exist') ||
    normalized.includes('schema cache')
  ) {
    return 'No se encontró la tabla public.assignments en Supabase.';
  }
  if (
    normalized.includes('permission') ||
    normalized.includes('row-level security') ||
    normalized.includes('policy') ||
    normalized.includes('jwt')
  ) {
    return 'Sin permisos para leer o editar asignaciones. Revisa las políticas RLS de admin.';
  }
  return 'No se pudieron cargar las asignaciones desde Supabase.';
}

export function AdminAssignmentsSection() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [updatingId, setUpdatingId] = useState<string | null>(null);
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

    async function loadAssignments() {
      const [assignmentsRes, profilesRes] = await Promise.all([
        client
          .from('assignments')
          .select('*')
          .order('created_at', { ascending: false }),
        client
          .from('profiles')
          .select('*')
          .order('full_name', { ascending: true }),
      ]);

      if (!active) return;

      if (assignmentsRes.error) {
        setErrorMsg(
          getFriendlyAssignmentsError(assignmentsRes.error.message)
        );
        setAssignments([]);
      } else {
        setErrorMsg(null);
        setAssignments(assignmentsRes.data ?? []);
      }

      if (!profilesRes.error && profilesRes.data) {
        setProfiles(profilesRes.data);
      }

      setLoading(false);
    }

    void loadAssignments();

    return () => {
      active = false;
    };
  }, [refreshTick]);

  const profilesById = useMemo(() => {
    const map: Record<string, Profile> = {};
    for (const p of profiles) {
      map[p.id] = p;
    }
    return map;
  }, [profiles]);

  const filteredAssignments = useMemo(() => {
    return assignments.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (debouncedSearch) {
        const studentName = profilesById[item.student_id]?.full_name ?? '';
        const teacherName = profilesById[item.teacher_id]?.full_name ?? '';
        const haystack = `${studentName} ${teacherName} ${item.package_name}`.toLowerCase();
        if (!haystack.includes(debouncedSearch)) return false;
      }
      return true;
    });
  }, [assignments, profilesById, statusFilter, debouncedSearch]);

  const editingAssignment = useMemo(
    () => assignments.find((a) => a.id === editingId) ?? null,
    [assignments, editingId]
  );

  const hasActiveFilters =
    searchInput.trim() !== '' || statusFilter !== 'all';

  function handleRefresh() {
    if (!isSupabaseConfigured || loading) return;
    setLoading(true);
    setErrorMsg(null);
    setRefreshTick((prev) => prev + 1);
  }

  function handleClearFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('all');
  }

  function openCreateModal() {
    setEditingId(null);
    setModalOpen(true);
  }

  function openEditModal(target: Assignment) {
    setEditingId(target.id);
    setModalOpen(true);
  }

  async function handleStatusChange(
    assignmentId: string,
    nextStatus: AssignmentStatus
  ) {
    if (!supabase) {
      showToast('error', 'Supabase no está configurado.');
      return;
    }

    const previous = assignments.find((item) => item.id === assignmentId);
    if (!previous || previous.status === nextStatus) return;

    const previousStatus = previous.status;

    setUpdatingId(assignmentId);
    setAssignments((prev) =>
      prev.map((item) =>
        item.id === assignmentId ? { ...item, status: nextStatus } : item
      )
    );

    const { error } = await supabase
      .from('assignments')
      .update({ status: nextStatus })
      .eq('id', assignmentId);

    setUpdatingId(null);

    if (error) {
      setAssignments((prev) =>
        prev.map((item) =>
          item.id === assignmentId
            ? { ...item, status: previousStatus }
            : item
        )
      );
      showToast(
        'error',
        'No se pudo actualizar el estado. Se restauró el valor anterior.'
      );
      return;
    }

    const label = getAssignmentStatusMeta(nextStatus).label;
    showToast('success', `Asignación actualizada a "${label}".`);
  }

  function handleSaved(saved: Assignment, mode: 'create' | 'edit') {
    if (mode === 'create') {
      setAssignments((prev) => [saved, ...prev]);
      showToast('success', 'Asignación creada correctamente.');
    } else {
      setAssignments((prev) =>
        prev.map((item) => (item.id === saved.id ? saved : item))
      );
      showToast('success', 'Asignación actualizada correctamente.');
    }
  }

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <section className="soft-card-shadow rounded-3xl bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111111]">
              Asignaciones mensuales
            </h2>
            <p className="mt-0.5 text-xs text-[#5B616E]">
              Vincula cada estudiante con su profesor fijo, plan y día de cobro.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={!isSupabaseConfigured || loading}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#F6F7F8] px-4 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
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
              Nueva asignación
            </button>
          </div>
        </div>

        {/* Search + Status filter */}
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B616E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Buscar por estudiante, profesor o plan..."
              aria-label="Buscar asignaciones por estudiante o profesor"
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
              aria-label="Filtrar asignaciones por estado"
              className="h-11 w-full rounded-full border border-slate-200 bg-[#F6F7F8]/60 px-4 text-xs font-semibold text-[#111111] outline-none transition-colors focus:border-[#F45B35] focus:bg-white focus:ring-2 focus:ring-[#F45B35]/20 sm:text-sm"
            >
              <option value="all">Estado: Todas</option>
              {ASSIGNMENT_STATUS_OPTIONS.map((opt) => (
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
              ? 'Consultando asignaciones...'
              : `Mostrando ${filteredAssignments.length} de ${assignments.length} ${
                  assignments.length === 1 ? 'asignación' : 'asignaciones'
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
            variables de entorno para administrar asignaciones mensuales reales.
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

      {/* Results */}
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
      ) : filteredAssignments.length === 0 ? (
        <div className="soft-card-shadow flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-[#252263]">
            <CalendarRange className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-4 font-display text-base font-bold text-[#111111]">
            {hasActiveFilters
              ? 'No hay asignaciones que coincidan'
              : 'Aún no hay asignaciones registradas'}
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#5B616E]">
            {hasActiveFilters
              ? 'Prueba ajustando el buscador o seleccionando otro estado.'
              : 'Crea la primera asignación para vincular un estudiante con su profesor y día de cobro.'}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-[#111111] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#F45B35]"
            >
              Mostrar todas las asignaciones
            </button>
          ) : (
            isSupabaseConfigured && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#F45B35] px-4 text-xs font-bold text-white transition-colors hover:bg-[#DF4924]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Nueva asignación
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
                    <th className="px-5 py-3.5">Estudiante</th>
                    <th className="px-4 py-3.5">Profesor asignado</th>
                    <th className="px-4 py-3.5">Plan / Horas</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">
                      Monto mensual
                    </th>
                    <th className="px-4 py-3.5 whitespace-nowrap">
                      Día de cobro
                    </th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Estado</th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAssignments.map((item) => {
                    const student = profilesById[item.student_id];
                    const teacher = profilesById[item.teacher_id];
                    const statusMeta = getAssignmentStatusMeta(item.status);
                    const isUpdating = updatingId === item.id;

                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-[#F6F7F8]/60"
                      >
                        <td className="px-5 py-4 align-middle font-semibold text-[#111111] whitespace-nowrap">
                          {student?.full_name ?? 'Estudiante'}
                        </td>
                        <td className="px-4 py-4 align-middle text-[#3F444E] whitespace-nowrap">
                          {teacher?.full_name ?? 'Profesor'}
                        </td>
                        <td className="px-4 py-4 align-middle text-xs font-medium text-[#3F444E]">
                          {item.package_name}
                        </td>
                        <td className="px-4 py-4 align-middle font-display text-sm font-bold text-[#111111] tabular-nums whitespace-nowrap">
                          {formatCurrency(Number(item.monthly_price))}
                        </td>
                        <td className="px-4 py-4 align-middle text-xs text-[#5B616E] tabular-nums whitespace-nowrap">
                          Día {item.billing_day}
                        </td>
                        <td className="px-4 py-4 align-middle whitespace-nowrap">
                          <select
                            value={item.status}
                            disabled={isUpdating}
                            aria-label={`Cambiar estado de asignación de ${student?.full_name ?? 'estudiante'}`}
                            onChange={(event) =>
                              handleStatusChange(
                                item.id,
                                event.target.value as AssignmentStatus
                              )
                            }
                            className={`h-8 rounded-full border px-3 text-[11px] font-bold outline-none transition-colors focus:ring-2 disabled:opacity-60 ${statusMeta.selectClass}`}
                          >
                            {ASSIGNMENT_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-4 align-middle text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex h-8 items-center gap-1 rounded-full bg-[#F6F7F8] px-3 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Editar
                          </button>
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
            {filteredAssignments.map((item) => {
              const student = profilesById[item.student_id];
              const teacher = profilesById[item.teacher_id];
              const statusMeta = getAssignmentStatusMeta(item.status);
              const isUpdating = updatingId === item.id;

              return (
                <article
                  key={item.id}
                  className="soft-card-shadow rounded-3xl bg-white p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[#111111]">
                        {student?.full_name ?? 'Estudiante'}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#5B616E]">
                        Prof. {teacher?.full_name ?? 'Por asignar'}
                      </p>
                    </div>
                    <p className="shrink-0 font-display text-sm font-bold text-[#111111] tabular-nums">
                      {formatCurrency(Number(item.monthly_price))}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-full bg-[#F6F7F8] px-2.5 py-0.5 font-medium text-[#3F444E]">
                      {item.package_name}
                    </span>
                    <span className="rounded-full bg-[#F6F7F8] px-2.5 py-0.5 font-medium text-[#5B616E] tabular-nums">
                      Día {item.billing_day}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <select
                      value={item.status}
                      disabled={isUpdating}
                      aria-label={`Cambiar estado de asignación de ${student?.full_name ?? 'estudiante'}`}
                      onChange={(event) =>
                        handleStatusChange(
                          item.id,
                          event.target.value as AssignmentStatus
                        )
                      }
                      className={`h-8 rounded-full border px-3 text-[11px] font-bold outline-none focus:ring-2 disabled:opacity-60 ${statusMeta.selectClass}`}
                    >
                      {ASSIGNMENT_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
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
      <AssignmentFormModal
        open={modalOpen}
        editingAssignment={editingAssignment}
        profiles={profiles}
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
