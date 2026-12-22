'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Profile } from '@/types/database';
import {
  formatCurrency,
  getProfileRoleBadgeMeta,
  getProfileStatusMeta,
} from '@/components/admin/adminTypes';
import { ProfileFormModal } from '@/components/admin/ProfileFormModal';

type RoleTab = 'all' | 'teacher' | 'student';
type StatusFilter = 'all' | 'active' | 'inactive';

interface ToastMessage {
  id: number;
  kind: 'success' | 'error';
  text: string;
}

function getFriendlyProfilesError(message?: string): string {
  const normalized = (message ?? '').toLowerCase();
  if (
    normalized.includes('relation') ||
    normalized.includes('does not exist') ||
    normalized.includes('schema cache')
  ) {
    return 'No se encontró la tabla public.profiles en Supabase.';
  }
  if (
    normalized.includes('permission') ||
    normalized.includes('row-level security') ||
    normalized.includes('policy') ||
    normalized.includes('jwt')
  ) {
    return 'Sin permisos para leer o editar perfiles. Revisa las políticas RLS de admin.';
  }
  return 'No se pudieron cargar los perfiles desde Supabase.';
}

export function AdminProfilesSection() {
  const { profile: currentAdmin } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [studentPlans, setStudentPlans] = useState<Record<string, string>>({});
  const [leadPhonesByEmail, setLeadPhonesByEmail] = useState<
    Record<string, string>
  >({});
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [roleTab, setRoleTab] = useState<RoleTab>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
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

    async function loadProfiles() {
      const [profilesRes, assignmentsRes, leadsRes] = await Promise.all([
        client
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false }),
        client
          .from('assignments')
          .select('student_id, package_name, status, created_at')
          .order('created_at', { ascending: false }),
        client
          .from('leads')
          .select('email, phone, created_at')
          .order('created_at', { ascending: false }),
      ]);

      if (!active) return;

      if (profilesRes.error) {
        setErrorMsg(getFriendlyProfilesError(profilesRes.error.message));
        setProfiles([]);
      } else {
        setErrorMsg(null);
        setProfiles(profilesRes.data ?? []);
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

      if (!leadsRes.error && leadsRes.data) {
        const phoneMap: Record<string, string> = {};
        for (const row of leadsRes.data) {
          const key = row.email.trim().toLowerCase();
          if (row.phone && !phoneMap[key]) {
            phoneMap[key] = row.phone;
          }
        }
        setLeadPhonesByEmail(phoneMap);
      }

      setLoading(false);
    }

    void loadProfiles();

    return () => {
      active = false;
    };
  }, [refreshTick]);

  const tabCounts = useMemo(() => {
    let teachers = 0;
    let students = 0;
    for (const p of profiles) {
      if (p.role === 'teacher') teachers += 1;
      else if (p.role === 'student') students += 1;
    }
    return {
      all: profiles.length,
      teacher: teachers,
      student: students,
    };
  }, [profiles]);

  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      if (roleTab !== 'all' && p.role !== roleTab) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (debouncedSearch) {
        const haystack = `${p.full_name} ${p.email}`.toLowerCase();
        if (!haystack.includes(debouncedSearch)) return false;
      }
      return true;
    });
  }, [profiles, roleTab, statusFilter, debouncedSearch]);

  const existingEmails = useMemo(
    () => profiles.map((p) => p.email.trim().toLowerCase()),
    [profiles]
  );

  const editingProfile = useMemo(
    () => profiles.find((p) => p.id === editingProfileId) ?? null,
    [profiles, editingProfileId]
  );

  const hasActiveFilters =
    roleTab !== 'all' || statusFilter !== 'all' || searchInput.trim() !== '';

  function handleRefresh() {
    if (!isSupabaseConfigured || loading) return;
    setLoading(true);
    setErrorMsg(null);
    setRefreshTick((prev) => prev + 1);
  }

  function handleClearFilters() {
    setRoleTab('all');
    setStatusFilter('all');
    setSearchInput('');
    setDebouncedSearch('');
  }

  function openCreateModal() {
    setEditingProfileId(null);
    setModalOpen(true);
  }

  function openEditModal(target: Profile) {
    setEditingProfileId(target.id);
    setModalOpen(true);
  }

  async function handleToggleStatus(target: Profile) {
    if (!supabase) {
      showToast('error', 'Supabase no está configurado.');
      return;
    }
    if (currentAdmin && target.id === currentAdmin.id) {
      showToast('error', 'No puedes desactivar tu propia cuenta de admin.');
      return;
    }

    const previousStatus = target.status;
    const nextStatus = target.status === 'active' ? 'inactive' : 'active';

    // Optimistic update
    setTogglingId(target.id);
    setProfiles((prev) =>
      prev.map((item) =>
        item.id === target.id ? { ...item, status: nextStatus } : item
      )
    );

    const { error } = await supabase
      .from('profiles')
      .update({ status: nextStatus })
      .eq('id', target.id);

    setTogglingId(null);

    if (error) {
      // Rollback on failure
      setProfiles((prev) =>
        prev.map((item) =>
          item.id === target.id ? { ...item, status: previousStatus } : item
        )
      );
      showToast(
        'error',
        'No se pudo cambiar el estado del perfil. Se restauró el valor anterior.'
      );
      return;
    }

    showToast(
      'success',
      nextStatus === 'active'
        ? `${target.full_name} ahora está activo.`
        : `${target.full_name} fue desactivado.`
    );
  }

  function handleSavedProfile(saved: Profile, mode: 'create' | 'edit') {
    if (mode === 'create') {
      setProfiles((prev) => [saved, ...prev]);
      showToast('success', `Perfil de ${saved.full_name} creado correctamente.`);
    } else {
      setProfiles((prev) =>
        prev.map((item) => (item.id === saved.id ? saved : item))
      );
      showToast(
        'success',
        `Perfil de ${saved.full_name} actualizado correctamente.`
      );
    }
  }

  const tabs: Array<{ id: RoleTab; label: string; count: number }> = [
    { id: 'all', label: 'Todos', count: tabCounts.all },
    { id: 'teacher', label: 'Profesores', count: tabCounts.teacher },
    { id: 'student', label: 'Estudiantes', count: tabCounts.student },
  ];

  return (
    <div className="space-y-5">
      {/* Header, Tabs & Filters */}
      <section className="soft-card-shadow rounded-3xl bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111111]">
              Directorio de perfiles
            </h2>
            <p className="mt-0.5 text-xs text-[#5B616E]">
              Administra profesores, estudiantes, estados y tarifas por hora.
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
              Nuevo perfil
            </button>
          </div>
        </div>

        {/* Role Tabs */}
        <div
          role="tablist"
          aria-label="Filtrar perfiles por rol"
          className="mt-5 inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl bg-[#F6F7F8] p-1.5"
        >
          {tabs.map((tab) => {
            const active = roleTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setRoleTab(tab.id)}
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

        {/* Search + Status Filter */}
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
              placeholder="Buscar por nombre o correo electrónico..."
              aria-label="Buscar perfiles por nombre o correo"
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
              aria-label="Filtrar por estado"
              className="h-11 w-full rounded-full border border-slate-200 bg-[#F6F7F8]/60 px-4 text-xs font-semibold text-[#111111] outline-none transition-colors focus:border-[#F45B35] focus:bg-white focus:ring-2 focus:ring-[#F45B35]/20 sm:text-sm"
            >
              <option value="all">Estado: Todos</option>
              <option value="active">Activo</option>
              <option value="inactive">Inactivo</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B616E]">
          <span className="tabular-nums">
            {loading
              ? 'Consultando perfiles...'
              : `Mostrando ${filteredProfiles.length} de ${profiles.length} ${
                  profiles.length === 1 ? 'perfil' : 'perfiles'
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
            variables de entorno para consultar y administrar perfiles reales.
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
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 py-4"
              aria-hidden="true"
            >
              <div className="space-y-2">
                <div className="h-4 w-36 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-52 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-6 w-16 animate-pulse rounded-full bg-slate-100" />
                <div className="h-8 w-20 animate-pulse rounded-full bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProfiles.length === 0 ? (
        <div className="soft-card-shadow flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C8F34A]/50 text-[#111111]">
            <Users className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-4 font-display text-base font-bold text-[#111111]">
            {hasActiveFilters
              ? 'No hay perfiles que coincidan con el filtro'
              : 'Aún no hay perfiles registrados'}
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#5B616E]">
            {hasActiveFilters
              ? 'Prueba cambiando de pestaña, ajustando el estado o limpiando la búsqueda.'
              : 'Da de alta el primer profesor o estudiante con el botón "+ Nuevo perfil".'}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-[#111111] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#F45B35]"
            >
              Mostrar todos los perfiles
            </button>
          ) : (
            isSupabaseConfigured && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#F45B35] px-4 text-xs font-bold text-white transition-colors hover:bg-[#DF4924]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Nuevo perfil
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
                    <th className="px-5 py-3.5">Nombre</th>
                    <th className="px-4 py-3.5">Correo</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Rol</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Estado</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">
                      Tarifa / Plan
                    </th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProfiles.map((p) => {
                    const roleMeta = getProfileRoleBadgeMeta(p.role);
                    const statusMeta = getProfileStatusMeta(p.status);
                    const isActive = p.status === 'active';
                    const isSelfAdmin = Boolean(
                      currentAdmin && p.id === currentAdmin.id
                    );
                    const isToggling = togglingId === p.id;
                    const planOrRate =
                      p.role === 'teacher'
                        ? p.hourly_rate !== null
                          ? `${formatCurrency(Number(p.hourly_rate))}/h`
                          : 'Sin tarifa'
                        : p.role === 'student'
                          ? studentPlans[p.id] ?? 'Sin plan'
                          : '—';

                    return (
                      <tr
                        key={p.id}
                        className="transition-colors hover:bg-[#F6F7F8]/60"
                      >
                        <td className="px-5 py-4 align-middle font-semibold text-[#111111] whitespace-nowrap">
                          {p.full_name}
                        </td>
                        <td className="px-4 py-4 align-middle text-xs text-[#3F444E]">
                          <span className="block max-w-[220px] truncate">
                            {p.email}
                          </span>
                        </td>
                        <td className="px-4 py-4 align-middle whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${roleMeta.badgeClass}`}
                          >
                            {roleMeta.label}
                          </span>
                        </td>
                        <td className="px-4 py-4 align-middle whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </td>
                        <td className="px-4 py-4 align-middle text-xs font-medium text-[#3F444E] tabular-nums whitespace-nowrap">
                          {planOrRate}
                        </td>
                        <td className="px-5 py-4 align-middle text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2.5">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={isActive}
                              aria-label={
                                isActive
                                  ? `Desactivar a ${p.full_name}`
                                  : `Activar a ${p.full_name}`
                              }
                              title={
                                isSelfAdmin
                                  ? 'No puedes desactivar tu propia cuenta'
                                  : isActive
                                    ? 'Desactivar perfil'
                                    : 'Activar perfil'
                              }
                              disabled={isSelfAdmin || isToggling}
                              onClick={() => handleToggleStatus(p)}
                              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 ${
                                isActive ? 'bg-[#111111]' : 'bg-slate-200'
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 rounded-full transition-transform ${
                                  isActive
                                    ? 'translate-x-6 bg-[#C8F34A]'
                                    : 'translate-x-1 bg-white shadow-sm'
                                }`}
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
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
            {filteredProfiles.map((p) => {
              const roleMeta = getProfileRoleBadgeMeta(p.role);
              const statusMeta = getProfileStatusMeta(p.status);
              const isActive = p.status === 'active';
              const isSelfAdmin = Boolean(
                currentAdmin && p.id === currentAdmin.id
              );
              const isToggling = togglingId === p.id;
              const planOrRate =
                p.role === 'teacher'
                  ? p.hourly_rate !== null
                    ? `${formatCurrency(Number(p.hourly_rate))}/h`
                    : 'Sin tarifa'
                  : p.role === 'student'
                    ? studentPlans[p.id] ?? 'Sin plan'
                    : '—';

              return (
                <article
                  key={p.id}
                  className="soft-card-shadow rounded-3xl bg-white p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-[#111111]">
                        {p.full_name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#5B616E]">
                        {p.email}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${roleMeta.badgeClass}`}
                    >
                      {roleMeta.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                    <span className="rounded-full bg-[#F6F7F8] px-2.5 py-0.5 text-[11px] font-medium text-[#3F444E] tabular-nums">
                      {p.role === 'teacher' ? 'Tarifa: ' : p.role === 'student' ? 'Plan: ' : ''}
                      {planOrRate}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isActive}
                        aria-label={
                          isActive
                            ? `Desactivar a ${p.full_name}`
                            : `Activar a ${p.full_name}`
                        }
                        disabled={isSelfAdmin || isToggling}
                        onClick={() => handleToggleStatus(p)}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                          isActive ? 'bg-[#111111]' : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 rounded-full transition-transform ${
                            isActive
                              ? 'translate-x-6 bg-[#C8F34A]'
                              : 'translate-x-1 bg-white shadow-sm'
                          }`}
                        />
                      </button>
                      <span className="text-[11px] font-medium text-[#5B616E]">
                        {isActive ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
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
      <ProfileFormModal
        open={modalOpen}
        editingProfile={editingProfile}
        currentAdminId={currentAdmin?.id ?? null}
        existingEmails={existingEmails}
        linkedPhone={
          editingProfile
            ? leadPhonesByEmail[editingProfile.email.trim().toLowerCase()] ??
              null
            : null
        }
        onClose={() => {
          setModalOpen(false);
          setEditingProfileId(null);
        }}
        onSaved={handleSavedProfile}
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
