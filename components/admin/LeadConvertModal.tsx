'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  UserPlus,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Lead, Profile } from '@/types/database';
import { getLeadTypeLabel } from '@/components/admin/adminTypes';

interface LeadConvertModalProps {
  lead: Lead | null;
  onClose: () => void;
  onConverted: (leadId: string, message: string) => void;
  onError: (message: string) => void;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function sanitizeSqlLiteral(value: string): string {
  return value.replace(/'/g, "''");
}

export function LeadConvertModal({
  lead,
  onClose,
  onConverted,
  onError,
}: LeadConvertModalProps) {
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [existingProfile, setExistingProfile] = useState<Profile | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [authUserId, setAuthUserId] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!lead || !supabase) return;

    let active = true;
    const client = supabase;
    const targetEmail = lead.email.trim();
    const initialRate =
      lead.type === 'teacher' && lead.desired_rate !== null
        ? String(lead.desired_rate)
        : '';

    async function checkDuplicate() {
      setChecking(true);
      setLookupError(null);
      setExistingProfile(null);
      setAuthUserId('');
      setHourlyRate(initialRate);

      const { data, error } = await client
        .from('profiles')
        .select('*')
        .ilike('email', targetEmail)
        .maybeSingle();

      if (!active) return;

      if (error) {
        setLookupError(
          'No se pudo validar si ya existe un perfil con este correo. Revisa permisos RLS en la tabla profiles.'
        );
      } else if (data) {
        setExistingProfile(data);
        if (data.hourly_rate !== null && data.hourly_rate !== undefined) {
          setHourlyRate(String(data.hourly_rate));
        }
      }
      setChecking(false);
    }

    void checkDuplicate();

    return () => {
      active = false;
    };
  }, [lead]);

  useEffect(() => {
    if (!lead) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lead, submitting, onClose]);

  if (!lead) return null;

  const currentLead = lead;
  const roleLabel = getLeadTypeLabel(currentLead.type);
  const parsedRate =
    currentLead.type === 'teacher' && hourlyRate.trim() !== ''
      ? Number(hourlyRate)
      : null;

  const safeSqlEmail = sanitizeSqlLiteral(currentLead.email.trim());
  const safeSqlName = sanitizeSqlLiteral(currentLead.full_name.trim());
  const sqlRateValue =
    parsedRate !== null && Number.isFinite(parsedRate) && parsedRate >= 0
      ? String(parsedRate)
      : 'null';

  const profileSeedSql = `insert into public.profiles (id, full_name, email, role, status, hourly_rate)
select u.id, '${safeSqlName}', u.email, '${currentLead.type}', 'active', ${sqlRateValue}
from auth.users u
where lower(u.email) = lower('${safeSqlEmail}')
on conflict (id) do update
set full_name = excluded.full_name,
    role = excluded.role,
    status = 'active',
    hourly_rate = coalesce(excluded.hourly_rate, public.profiles.hourly_rate);`;

  async function copySnippet(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      onError('No se pudo copiar al portapapeles.');
    }
  }

  async function handleUpdateExistingProfile() {
    if (!supabase || !existingProfile) return;
    if (
      currentLead.type === 'teacher' &&
      hourlyRate.trim() !== '' &&
      (parsedRate === null || !Number.isFinite(parsedRate) || parsedRate < 0)
    ) {
      onError('Ingresa una tarifa por hora válida.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: currentLead.full_name.trim(),
          role: existingProfile.role === 'admin' ? 'admin' : currentLead.type,
          status: 'active',
          hourly_rate:
            currentLead.type === 'teacher'
              ? parsedRate
              : existingProfile.hourly_rate,
        })
        .eq('id', existingProfile.id);

      if (profileError) {
        onError(
          'No se pudo actualizar el perfil existente. Verifica permisos RLS de admin.'
        );
        return;
      }

      const { error: leadError } = await supabase
        .from('leads')
        .update({ status: 'approved' })
        .eq('id', currentLead.id);

      if (leadError) {
        onError(
          'El perfil se actualizó, pero no se pudo marcar el lead como convertido.'
        );
        return;
      }

      onConverted(
        currentLead.id,
        `Perfil actualizado y lead de ${currentLead.full_name} marcado como convertido.`
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateWithAuthUuid() {
    if (!supabase) return;
    const trimmedId = authUserId.trim();
    if (!UUID_REGEX.test(trimmedId)) {
      onError(
        'Ingresa un UUID válido de Supabase Auth → Users para vincular el perfil.'
      );
      return;
    }
    if (
      currentLead.type === 'teacher' &&
      hourlyRate.trim() !== '' &&
      (parsedRate === null || !Number.isFinite(parsedRate) || parsedRate < 0)
    ) {
      onError('Ingresa una tarifa por hora válida.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from('profiles').insert({
        id: trimmedId,
        full_name: currentLead.full_name.trim(),
        email: currentLead.email.trim(),
        role: currentLead.type,
        status: 'active',
        hourly_rate: currentLead.type === 'teacher' ? parsedRate : null,
      });

      if (insertError) {
        const msg = insertError.message.toLowerCase();
        if (msg.includes('foreign key') || msg.includes('profiles_id_fkey')) {
          onError(
            'Ese UUID aún no existe en auth.users. Crea primero el usuario en Supabase Auth → Users.'
          );
        } else if (msg.includes('duplicate') || msg.includes('unique')) {
          onError('Ya existe un perfil registrado con ese correo o UUID.');
        } else {
          onError(
            'No se pudo crear el perfil. Verifica los permisos RLS de admin.'
          );
        }
        return;
      }

      const { error: leadError } = await supabase
        .from('leads')
        .update({ status: 'approved' })
        .eq('id', currentLead.id);

      if (leadError) {
        onError(
          'El perfil fue creado, pero no se pudo marcar el lead como convertido.'
        );
        return;
      }

      onConverted(
        currentLead.id,
        `Perfil de ${roleLabel.toLowerCase()} creado y lead marcado como convertido.`
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleMarkConvertedOnly() {
    if (!supabase) return;
    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('leads')
        .update({ status: 'approved' })
        .eq('id', currentLead.id);

      if (error) {
        onError('No se pudo actualizar el estado del lead en Supabase.');
        return;
      }

      onConverted(
        currentLead.id,
        `${currentLead.full_name} marcado como convertido.`
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="convert-lead-title"
    >
      <div
        className="fixed inset-0 bg-[#111111]/45 backdrop-blur-[2px]"
        onClick={() => {
          if (!submitting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-[0_28px_70px_-20px_rgba(17,17,17,0.35)] sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FDEFE4] text-[#F45B35]">
              <UserPlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="convert-lead-title"
                className="font-display text-lg font-bold text-[#111111]"
              >
                Convertir a perfil
              </h2>
              <p className="text-xs text-[#5B616E]">
                {currentLead.full_name} · {roleLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Cerrar ventana de conversión"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F6F7F8] text-[#5B616E] transition-colors hover:bg-[#111111] hover:text-white disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {checking ? (
            <div className="flex items-center justify-center gap-2.5 rounded-2xl bg-[#F6F7F8] px-4 py-8 text-sm text-[#5B616E]">
              <Loader2
                className="h-4 w-4 animate-spin text-[#F45B35]"
                aria-hidden="true"
              />
              Verificando duplicados por correo en perfiles...
            </div>
          ) : lookupError ? (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#F45B35]/20 bg-[#FDEFE4]/70 px-4 py-3 text-xs leading-relaxed text-[#3F444E]">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#F45B35]"
                aria-hidden="true"
              />
              <p>{lookupError}</p>
            </div>
          ) : existingProfile ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-2xl bg-[#C8F34A]/35 px-4 py-3 text-xs leading-relaxed text-[#111111]">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <p>
                  Ya existe un perfil registrado con{' '}
                  <strong>{existingProfile.email}</strong> (estado actual:{' '}
                  <strong>{existingProfile.status}</strong>). Puedes
                  actualizarlo a activo y marcar este lead como convertido.
                </p>
              </div>

              {existingProfile.role === 'admin' && (
                <p className="rounded-2xl bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
                  Este correo pertenece a un administrador; se conservará su rol
                  de admin.
                </p>
              )}

              {currentLead.type === 'teacher' && (
                <div>
                  <label
                    htmlFor="convert-hourly-rate-existing"
                    className="block text-xs font-semibold text-[#111111]"
                  >
                    Tarifa por hora (USD)
                  </label>
                  <input
                    id="convert-hourly-rate-existing"
                    type="number"
                    min="0"
                    step="0.5"
                    value={hourlyRate}
                    onChange={(event) => setHourlyRate(event.target.value)}
                    placeholder="Ej. 15"
                    className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-[#F45B35] focus:ring-2 focus:ring-[#F45B35]/20"
                  />
                </div>
              )}

              <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onClose}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-slate-200 px-5 text-sm font-semibold text-[#5B616E] transition-colors hover:bg-[#F6F7F8]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleUpdateExistingProfile}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#111111] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#F45B35] disabled:opacity-60"
                >
                  {submitting && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  Actualizar perfil y convertir
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-2xl bg-[#FDEFE4]/70 px-4 py-3 text-xs leading-relaxed text-[#3F444E]">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#F45B35]"
                  aria-hidden="true"
                />
                <p>
                  No existe todavía una cuenta en{' '}
                  <strong className="text-[#111111]">public.profiles</strong>{' '}
                  para <strong>{currentLead.email}</strong>. Por seguridad de
                  Supabase, cada perfil debe vincularse a un usuario creado en{' '}
                  <strong className="text-[#111111]">
                    Supabase Auth → Users
                  </strong>
                  .
                </p>
              </div>

              {currentLead.type === 'teacher' && (
                <div>
                  <label
                    htmlFor="convert-hourly-rate-new"
                    className="block text-xs font-semibold text-[#111111]"
                  >
                    Tarifa por hora (USD)
                  </label>
                  <input
                    id="convert-hourly-rate-new"
                    type="number"
                    min="0"
                    step="0.5"
                    value={hourlyRate}
                    onChange={(event) => setHourlyRate(event.target.value)}
                    placeholder="Ej. 15"
                    className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-[#F45B35] focus:ring-2 focus:ring-[#F45B35]/20"
                  />
                </div>
              )}

              {/* Optional direct UUID insert */}
              <div className="rounded-2xl border border-slate-200/80 bg-[#F6F7F8]/70 p-4 space-y-2.5">
                <label
                  htmlFor="convert-auth-uuid"
                  className="block text-xs font-semibold text-[#111111]"
                >
                  Opción A: ¿Ya creaste el usuario en Supabase Auth?
                </label>
                <input
                  id="convert-auth-uuid"
                  type="text"
                  value={authUserId}
                  onChange={(event) => setAuthUserId(event.target.value)}
                  placeholder="Pega su User UID (uuid)"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-mono outline-none focus:border-[#F45B35] focus:ring-2 focus:ring-[#F45B35]/20"
                />
                <button
                  type="button"
                  disabled={submitting || !authUserId.trim()}
                  onClick={handleCreateWithAuthUuid}
                  className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#F45B35] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {submitting && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  Crear perfil y marcar como convertido
                </button>
              </div>

              {/* Copyable SQL helper */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#111111]">
                    Opción B: SQL seguro tras invitarlo en Auth
                  </p>
                  <button
                    type="button"
                    onClick={() => copySnippet(profileSeedSql, 'sql')}
                    className="inline-flex items-center gap-1 rounded-full bg-[#F6F7F8] px-3 py-1 text-[11px] font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                  >
                    {copiedKey === 'sql' ? (
                      <>
                        <Check
                          className="h-3 w-3 text-emerald-600"
                          aria-hidden="true"
                        />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        Copiar SQL
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-[#111111] p-3 text-[11px] leading-relaxed text-[#C8F34A]">
                  {profileSeedSql}
                </pre>
              </div>

              <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-between">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onClose}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-slate-200 px-5 text-sm font-semibold text-[#5B616E] transition-colors hover:bg-[#F6F7F8]"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleMarkConvertedOnly}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#C8F34A] px-5 text-sm font-bold text-[#111111] transition-colors hover:bg-[#b8e539] disabled:opacity-60"
                >
                  {submitting && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  Solo marcar lead convertido
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
