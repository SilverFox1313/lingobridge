'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Loader2,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Profile, ProfileStatus } from '@/types/database';
import { getSafeExternalUrl } from '@/components/admin/adminTypes';

interface ProfileFormModalProps {
  open: boolean;
  editingProfile: Profile | null;
  currentAdminId: string | null;
  existingEmails: string[];
  linkedPhone?: string | null;
  onClose: () => void;
  onSaved: (profile: Profile, mode: 'create' | 'edit') => void;
  onError: (message: string) => void;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeSqlLiteral(value: string): string {
  return value.replace(/'/g, "''");
}

export function ProfileFormModal({
  open,
  editingProfile,
  currentAdminId,
  existingEmails,
  linkedPhone,
  onClose,
  onSaved,
  onError,
}: ProfileFormModalProps) {
  const isEdit = Boolean(editingProfile);
  const isEditingAdmin = editingProfile?.role === 'admin';
  const isEditingSelf = Boolean(
    editingProfile && currentAdminId && editingProfile.id === currentAdminId
  );

  const [authUid, setAuthUid] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'teacher' | 'student'>('student');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [hourlyRate, setHourlyRate] = useState('');
  const [meetLink, setMeetLink] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    if (!open) return;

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
  }, [open, submitting, onClose]);

  useEffect(() => {
    if (!open) return;
    // Defer state sync to microtask to avoid synchronous setState warnings
    const id = window.setTimeout(() => {
      setFieldErrors({});
      setSubmitError(null);
      setCopiedSql(false);

      if (editingProfile) {
        setAuthUid(editingProfile.id);
        setFullName(editingProfile.full_name);
        setEmail(editingProfile.email);
        setRole(editingProfile.role === 'teacher' ? 'teacher' : 'student');
        setStatus(editingProfile.status === 'inactive' ? 'inactive' : 'active');
        setHourlyRate(
          editingProfile.hourly_rate !== null &&
            editingProfile.hourly_rate !== undefined
            ? String(editingProfile.hourly_rate)
            : ''
        );
        setMeetLink(editingProfile.meet_link ?? '');
      } else {
        setAuthUid('');
        setFullName('');
        setEmail('');
        setRole('teacher');
        setStatus('active');
        setHourlyRate('');
        setMeetLink('');
      }
    }, 0);

    return () => window.clearTimeout(id);
  }, [open, editingProfile]);

  if (!open) return null;

  function clearFieldError(key: string) {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
  }

  function validate(): boolean {
    const errors: Record<string, string> = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedUid = authUid.trim();
    const trimmedMeet = meetLink.trim();

    if (!isEdit && !UUID_REGEX.test(trimmedUid)) {
      errors.authUid =
        'Ingresa un UUID válido obtenido en Supabase Auth → Users.';
    }

    if (trimmedName.length < 2) {
      errors.fullName = 'Ingresa el nombre completo (mínimo 2 caracteres).';
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Ingresa un correo electrónico válido.';
    } else {
      const originalEmail = editingProfile?.email.trim().toLowerCase() ?? '';
      if (
        trimmedEmail !== originalEmail &&
        existingEmails.includes(trimmedEmail)
      ) {
        errors.email = 'Ya existe un perfil registrado con este correo.';
      }
    }

    if (!isEditingAdmin && role === 'teacher') {
      const rateNum = Number(hourlyRate);
      if (hourlyRate.trim() === '' || !Number.isFinite(rateNum) || rateNum <= 0) {
        errors.hourlyRate = 'Indica una tarifa por hora válida mayor a 0.';
      }
    }

    if (trimmedMeet && !getSafeExternalUrl(trimmedMeet)) {
      errors.meetLink = 'Ingresa una URL válida que inicie con https:// o http://';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setSubmitError('Supabase no está configurado en este entorno.');
      return;
    }

    if (!validate()) return;

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedMeet = meetLink.trim() || null;
    const rateValue =
      !isEditingAdmin && role === 'teacher' ? Number(hourlyRate) : null;
    const nextStatus: ProfileStatus = isEditingSelf ? 'active' : status;

    setSubmitting(true);
    setSubmitError(null);

    try {
      if (isEdit && editingProfile) {
        const { data, error } = await supabase
          .from('profiles')
          .update({
            full_name: trimmedName,
            email: trimmedEmail,
            role: isEditingAdmin ? 'admin' : role,
            status: nextStatus,
            hourly_rate: isEditingAdmin
              ? editingProfile.hourly_rate
              : rateValue,
            meet_link: trimmedMeet,
          })
          .eq('id', editingProfile.id)
          .select('*')
          .single();

        if (error || !data) {
          const msg = (error?.message ?? '').toLowerCase();
          if (msg.includes('duplicate') || msg.includes('unique')) {
            setFieldErrors((prev) => ({
              ...prev,
              email: 'Ya existe otro perfil con este correo.',
            }));
          } else if (
            msg.includes('permission') ||
            msg.includes('row-level security')
          ) {
            setSubmitError(
              'Sin permisos para editar este perfil. Revisa las políticas RLS de admin.'
            );
          } else {
            setSubmitError('No se pudo guardar los cambios en Supabase.');
          }
          onError('No se pudo actualizar el perfil.');
          return;
        }

        onSaved(data, 'edit');
        onClose();
      } else {
        // Double-check duplicate email in Supabase before inserting
        const { data: existingRow } = await supabase
          .from('profiles')
          .select('id')
          .ilike('email', trimmedEmail)
          .maybeSingle();

        if (existingRow) {
          setFieldErrors((prev) => ({
            ...prev,
            email: 'Ya existe un perfil registrado con este correo.',
          }));
          return;
        }

        const { data, error } = await supabase
          .from('profiles')
          .insert({
            id: authUid.trim(),
            full_name: trimmedName,
            email: trimmedEmail,
            role,
            status: nextStatus,
            hourly_rate: rateValue,
            meet_link: trimmedMeet,
          })
          .select('*')
          .single();

        if (error || !data) {
          const msg = (error?.message ?? '').toLowerCase();
          if (msg.includes('foreign key') || msg.includes('profiles_id_fkey')) {
            setFieldErrors((prev) => ({
              ...prev,
              authUid:
                'Ese UUID no existe en auth.users. Crea primero el usuario en Supabase Auth → Users.',
            }));
          } else if (msg.includes('duplicate') || msg.includes('unique')) {
            setSubmitError('Ya existe un perfil con ese correo o UUID.');
          } else if (
            msg.includes('permission') ||
            msg.includes('row-level security')
          ) {
            setSubmitError(
              'Sin permisos para crear perfiles. Revisa las políticas RLS de admin.'
            );
          } else {
            setSubmitError('No se pudo crear el perfil en Supabase.');
          }
          onError('No se pudo crear el perfil.');
          return;
        }

        onSaved(data, 'create');
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  }

  const sqlName = sanitizeSqlLiteral(fullName.trim() || 'Nombre Apellido');
  const sqlEmail = sanitizeSqlLiteral(
    email.trim().toLowerCase() || 'usuario@ejemplo.com'
  );
  const sqlRate =
    role === 'teacher' && hourlyRate.trim() !== '' && Number(hourlyRate) > 0
      ? String(Number(hourlyRate))
      : 'null';
  const createSqlSnippet = `insert into public.profiles (id, full_name, email, role, status, hourly_rate)
select u.id, '${sqlName}', u.email, '${role}', '${status}', ${sqlRate}
from auth.users u
where lower(u.email) = lower('${sqlEmail}');`;

  async function handleCopySql() {
    try {
      await navigator.clipboard.writeText(createSqlSnippet);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 1800);
    } catch {
      onError('No se pudo copiar el SQL.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#111111]/45 backdrop-blur-[2px]"
        onClick={() => {
          if (!submitting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-[0_28px_70px_-20px_rgba(17,17,17,0.35)] sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FDEFE4] text-[#F45B35]">
              {isEdit ? (
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              ) : (
                <UserPlus className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <h2
                id="profile-modal-title"
                className="font-display text-lg font-bold text-[#111111]"
              >
                {isEdit ? 'Editar perfil' : 'Nuevo perfil'}
              </h2>
              <p className="text-xs text-[#5B616E]">
                {isEdit
                  ? 'Actualiza los datos en public.profiles.'
                  : 'Registra un profesor o estudiante vinculado a Supabase Auth.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Cerrar formulario de perfil"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F6F7F8] text-[#5B616E] transition-colors hover:bg-[#111111] hover:text-white disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-800"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <p>{submitError}</p>
            </div>
          )}

          {/* Create mode: Auth UID */}
          {!isEdit && (
            <div>
              <label
                htmlFor="profile-auth-uid"
                className="block text-xs font-semibold text-[#111111]"
              >
                User UID (Supabase Auth) *
              </label>
              <input
                id="profile-auth-uid"
                type="text"
                value={authUid}
                onChange={(event) => {
                  setAuthUid(event.target.value);
                  clearFieldError('authUid');
                }}
                placeholder="ej. 3f2504e0-4f89-11d3-9a0c-0305e82c3301"
                aria-invalid={fieldErrors.authUid ? 'true' : undefined}
                className={`mt-1.5 h-10 w-full rounded-xl border px-3.5 font-mono text-xs outline-none transition-colors focus:ring-2 ${
                  fieldErrors.authUid
                    ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                    : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
                }`}
              />
              {fieldErrors.authUid ? (
                <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                  {fieldErrors.authUid}
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-[#5B616E]">
                  Copia el UID tras crear la cuenta en Supabase Auth → Users.
                </p>
              )}
            </div>
          )}

          {/* Full name */}
          <div>
            <label
              htmlFor="profile-full-name"
              className="block text-xs font-semibold text-[#111111]"
            >
              Nombre completo *
            </label>
            <input
              id="profile-full-name"
              type="text"
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value);
                clearFieldError('fullName');
              }}
              placeholder="Ej. Ana Martínez"
              aria-invalid={fieldErrors.fullName ? 'true' : undefined}
              className={`mt-1.5 h-10 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors focus:ring-2 ${
                fieldErrors.fullName
                  ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                  : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
              }`}
            />
            {fieldErrors.fullName && (
              <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="profile-email"
              className="block text-xs font-semibold text-[#111111]"
            >
              Correo electrónico *
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearFieldError('email');
              }}
              placeholder="nombre@correo.com"
              aria-invalid={fieldErrors.email ? 'true' : undefined}
              className={`mt-1.5 h-10 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors focus:ring-2 ${
                fieldErrors.email
                  ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                  : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
              }`}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Role + Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="profile-role"
                className="block text-xs font-semibold text-[#111111]"
              >
                Rol *
              </label>
              {isEditingAdmin ? (
                <div className="mt-1.5 flex h-10 items-center rounded-xl border border-slate-200 bg-[#F6F7F8] px-3.5 text-sm font-semibold text-[#111111]">
                  Administrador (protegido)
                </div>
              ) : (
                <select
                  id="profile-role"
                  value={role}
                  onChange={(event) => {
                    const next = event.target.value as 'teacher' | 'student';
                    setRole(next);
                    clearFieldError('hourlyRate');
                  }}
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-[#111111] outline-none focus:border-[#F45B35] focus:ring-2 focus:ring-[#F45B35]/20"
                >
                  <option value="teacher">Profesor</option>
                  <option value="student">Estudiante</option>
                </select>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-status"
                className="block text-xs font-semibold text-[#111111]"
              >
                Estado *
              </label>
              {isEditingSelf ? (
                <div className="mt-1.5 flex h-10 items-center rounded-xl border border-[#a8d428] bg-[#C8F34A]/50 px-3.5 text-sm font-semibold text-[#111111]">
                  Activo (tu cuenta)
                </div>
              ) : (
                <select
                  id="profile-status"
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as 'active' | 'inactive')
                  }
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-[#111111] outline-none focus:border-[#F45B35] focus:ring-2 focus:ring-[#F45B35]/20"
                >
                  <option value="active">Activo</option>
                  <option value="inactive">Inactivo</option>
                </select>
              )}
            </div>
          </div>

          {/* Hourly Rate (required for teachers) */}
          {!isEditingAdmin && role === 'teacher' && (
            <div>
              <label
                htmlFor="profile-hourly-rate"
                className="block text-xs font-semibold text-[#111111]"
              >
                Tarifa por hora (USD) *
              </label>
              <input
                id="profile-hourly-rate"
                type="number"
                min="0"
                step="0.5"
                value={hourlyRate}
                onChange={(event) => {
                  setHourlyRate(event.target.value);
                  clearFieldError('hourlyRate');
                }}
                placeholder="Ej. 15"
                aria-invalid={fieldErrors.hourlyRate ? 'true' : undefined}
                className={`mt-1.5 h-10 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors focus:ring-2 ${
                  fieldErrors.hourlyRate
                    ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                    : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
                }`}
              />
              {fieldErrors.hourlyRate && (
                <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                  {fieldErrors.hourlyRate}
                </p>
              )}
            </div>
          )}

          {/* Meet Link (exists in public.profiles) */}
          <div>
            <label
              htmlFor="profile-meet-link"
              className="block text-xs font-semibold text-[#111111]"
            >
              Enlace de clase (Meet / Zoom)
            </label>
            <input
              id="profile-meet-link"
              type="url"
              value={meetLink}
              onChange={(event) => {
                setMeetLink(event.target.value);
                clearFieldError('meetLink');
              }}
              placeholder="https://meet.google.com/..."
              aria-invalid={fieldErrors.meetLink ? 'true' : undefined}
              className={`mt-1.5 h-10 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors focus:ring-2 ${
                fieldErrors.meetLink
                  ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                  : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
              }`}
            />
            {fieldErrors.meetLink && (
              <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                {fieldErrors.meetLink}
              </p>
            )}
          </div>

          {/* Read-only cross-referenced WhatsApp from leads when available */}
          {isEdit && linkedPhone && (
            <div className="rounded-2xl bg-[#F6F7F8] px-4 py-2.5 text-xs text-[#5B616E]">
              WhatsApp registrado en lead:{' '}
              <span className="font-semibold text-[#111111] tabular-nums">
                {linkedPhone}
              </span>
            </div>
          )}

          {/* Safe SQL helper on create */}
          {!isEdit && (
            <details className="rounded-2xl border border-slate-200/80 bg-[#F6F7F8]/60 p-3.5">
              <summary className="cursor-pointer text-xs font-semibold text-[#111111]">
                ¿Prefieres vincularlo con SQL tras crear el usuario en Auth?
              </summary>
              <div className="mt-2.5 space-y-2">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                  >
                    {copiedSql ? (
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
                  {createSqlSnippet}
                </pre>
              </div>
            </details>
          )}

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center rounded-full border border-slate-200 px-5 text-sm font-semibold text-[#5B616E] transition-colors hover:bg-[#F6F7F8]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#111111] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#F45B35] disabled:opacity-60"
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {isEdit ? 'Guardar cambios' : 'Crear perfil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
