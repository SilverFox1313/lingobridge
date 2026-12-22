'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CalendarRange,
  Loader2,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Assignment, AssignmentStatus, Profile } from '@/types/database';
import { ASSIGNMENT_STATUS_OPTIONS } from '@/components/admin/adminTypes';

interface AssignmentFormModalProps {
  open: boolean;
  editingAssignment: Assignment | null;
  profiles: Profile[];
  onClose: () => void;
  onSaved: (assignment: Assignment, mode: 'create' | 'edit') => void;
  onError: (message: string) => void;
}

const PLAN_PRESETS = [
  { label: 'Básico · 4 h/mes', value: 'Plan Básico (4 h/mes)', price: '80' },
  {
    label: 'Estándar · 8 h/mes',
    value: 'Plan Estándar (8 h/mes)',
    price: '150',
  },
  {
    label: 'Intensivo · 12 h/mes',
    value: 'Plan Intensivo (12 h/mes)',
    price: '210',
  },
];

export function AssignmentFormModal({
  open,
  editingAssignment,
  profiles,
  onClose,
  onSaved,
  onError,
}: AssignmentFormModalProps) {
  const isEdit = Boolean(editingAssignment);

  const [studentId, setStudentId] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [packageName, setPackageName] = useState('');
  const [monthlyPrice, setMonthlyPrice] = useState('');
  const [billingDay, setBillingDay] = useState('1');
  const [status, setStatus] = useState<AssignmentStatus>('active');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const studentOptions = profiles.filter(
    (p) =>
      p.role === 'student' &&
      (p.status === 'active' || p.id === editingAssignment?.student_id)
  );
  const teacherOptions = profiles.filter(
    (p) =>
      p.role === 'teacher' &&
      (p.status === 'active' || p.id === editingAssignment?.teacher_id)
  );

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
    const id = window.setTimeout(() => {
      setFieldErrors({});
      setSubmitError(null);

      if (editingAssignment) {
        setStudentId(editingAssignment.student_id);
        setTeacherId(editingAssignment.teacher_id);
        setPackageName(editingAssignment.package_name);
        setMonthlyPrice(String(editingAssignment.monthly_price));
        setBillingDay(String(editingAssignment.billing_day));
        setStatus(editingAssignment.status);
      } else {
        setStudentId('');
        setTeacherId('');
        setPackageName('');
        setMonthlyPrice('');
        setBillingDay('1');
        setStatus('active');
      }
    }, 0);

    return () => window.clearTimeout(id);
  }, [open, editingAssignment]);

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
    const trimmedPlan = packageName.trim();
    const priceNum = Number(monthlyPrice);
    const dayNum = Number(billingDay);

    if (!studentId) {
      errors.studentId = 'Selecciona un estudiante activo.';
    }
    if (!teacherId) {
      errors.teacherId = 'Selecciona un profesor activo.';
    }
    if (trimmedPlan.length < 2) {
      errors.packageName = 'Indica el nombre del plan u horas mensuales.';
    }
    if (
      monthlyPrice.trim() === '' ||
      !Number.isFinite(priceNum) ||
      priceNum < 0
    ) {
      errors.monthlyPrice = 'Ingresa un monto mensual válido (0 o mayor).';
    }
    if (
      billingDay.trim() === '' ||
      !Number.isInteger(dayNum) ||
      dayNum < 1 ||
      dayNum > 28
    ) {
      errors.billingDay = 'El día de cobro debe ser un número del 1 al 28.';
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

    const payload = {
      student_id: studentId,
      teacher_id: teacherId,
      package_name: packageName.trim(),
      monthly_price: Number(monthlyPrice),
      billing_day: Number(billingDay),
      status,
    };

    setSubmitting(true);
    setSubmitError(null);

    try {
      if (isEdit && editingAssignment) {
        const { data, error } = await supabase
          .from('assignments')
          .update(payload)
          .eq('id', editingAssignment.id)
          .select('*')
          .single();

        if (error || !data) {
          const msg = (error?.message ?? '').toLowerCase();
          if (
            msg.includes('permission') ||
            msg.includes('row-level security')
          ) {
            setSubmitError(
              'Sin permisos para editar asignaciones. Revisa las políticas RLS de admin.'
            );
          } else {
            setSubmitError('No se pudo actualizar la asignación en Supabase.');
          }
          onError('No se pudo guardar los cambios de la asignación.');
          return;
        }

        onSaved(data, 'edit');
        onClose();
      } else {
        const { data, error } = await supabase
          .from('assignments')
          .insert(payload)
          .select('*')
          .single();

        if (error || !data) {
          const msg = (error?.message ?? '').toLowerCase();
          if (
            msg.includes('permission') ||
            msg.includes('row-level security')
          ) {
            setSubmitError(
              'Sin permisos para crear asignaciones. Revisa las políticas RLS de admin.'
            );
          } else if (msg.includes('foreign key')) {
            setSubmitError(
              'El estudiante o profesor seleccionado no existe en public.profiles.'
            );
          } else {
            setSubmitError('No se pudo crear la asignación en Supabase.');
          }
          onError('No se pudo crear la asignación.');
          return;
        }

        onSaved(data, 'create');
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assignment-modal-title"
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
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-[#252263]">
              <CalendarRange className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="assignment-modal-title"
                className="font-display text-lg font-bold text-[#111111]"
              >
                {isEdit ? 'Editar asignación' : 'Nueva asignación'}
              </h2>
              <p className="text-xs text-[#5B616E]">
                Vincula estudiante, profesor, plan y día de cobro mensual.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Cerrar formulario de asignación"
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

          {/* Student */}
          <div>
            <label
              htmlFor="assignment-student"
              className="block text-xs font-semibold text-[#111111]"
            >
              Estudiante *
            </label>
            <select
              id="assignment-student"
              value={studentId}
              onChange={(event) => {
                setStudentId(event.target.value);
                clearFieldError('studentId');
              }}
              aria-invalid={fieldErrors.studentId ? 'true' : undefined}
              className={`mt-1.5 h-10 w-full rounded-xl border bg-white px-3 text-sm font-medium text-[#111111] outline-none transition-colors focus:ring-2 ${
                fieldErrors.studentId
                  ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                  : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
              }`}
            >
              <option value="">Selecciona un estudiante...</option>
              {studentOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name} ({s.email})
                  {s.status !== 'active' ? ' · inactivo' : ''}
                </option>
              ))}
            </select>
            {fieldErrors.studentId ? (
              <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                {fieldErrors.studentId}
              </p>
            ) : (
              studentOptions.length === 0 && (
                <p className="mt-1 text-[11px] text-amber-800">
                  No hay estudiantes activos aún. Crea uno en Directorio de
                  perfiles.
                </p>
              )
            )}
          </div>

          {/* Teacher */}
          <div>
            <label
              htmlFor="assignment-teacher"
              className="block text-xs font-semibold text-[#111111]"
            >
              Profesor asignado *
            </label>
            <select
              id="assignment-teacher"
              value={teacherId}
              onChange={(event) => {
                setTeacherId(event.target.value);
                clearFieldError('teacherId');
              }}
              aria-invalid={fieldErrors.teacherId ? 'true' : undefined}
              className={`mt-1.5 h-10 w-full rounded-xl border bg-white px-3 text-sm font-medium text-[#111111] outline-none transition-colors focus:ring-2 ${
                fieldErrors.teacherId
                  ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                  : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
              }`}
            >
              <option value="">Selecciona un profesor...</option>
              {teacherOptions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name} ({t.email})
                  {t.status !== 'active' ? ' · inactivo' : ''}
                </option>
              ))}
            </select>
            {fieldErrors.teacherId ? (
              <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                {fieldErrors.teacherId}
              </p>
            ) : (
              teacherOptions.length === 0 && (
                <p className="mt-1 text-[11px] text-amber-800">
                  No hay profesores activos aún. Crea uno en Directorio de
                  perfiles.
                </p>
              )
            )}
          </div>

          {/* Plan / Hours */}
          <div>
            <label
              htmlFor="assignment-plan"
              className="block text-xs font-semibold text-[#111111]"
            >
              Plan / Horas mensuales *
            </label>
            <input
              id="assignment-plan"
              type="text"
              value={packageName}
              onChange={(event) => {
                setPackageName(event.target.value);
                clearFieldError('packageName');
              }}
              placeholder="Ej. Plan Estándar (8 h/mes)"
              aria-invalid={fieldErrors.packageName ? 'true' : undefined}
              className={`mt-1.5 h-10 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors focus:ring-2 ${
                fieldErrors.packageName
                  ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                  : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
              }`}
            />
            {fieldErrors.packageName && (
              <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                {fieldErrors.packageName}
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PLAN_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => {
                    setPackageName(preset.value);
                    if (!monthlyPrice.trim()) setMonthlyPrice(preset.price);
                    clearFieldError('packageName');
                    clearFieldError('monthlyPrice');
                  }}
                  className="rounded-full bg-[#F6F7F8] px-2.5 py-1 text-[11px] font-medium text-[#3F444E] transition-colors hover:bg-[#C8F34A] hover:text-[#111111]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Price + Billing Day */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="assignment-price"
                className="block text-xs font-semibold text-[#111111]"
              >
                Monto mensual (USD) *
              </label>
              <input
                id="assignment-price"
                type="number"
                min="0"
                step="0.5"
                value={monthlyPrice}
                onChange={(event) => {
                  setMonthlyPrice(event.target.value);
                  clearFieldError('monthlyPrice');
                }}
                placeholder="Ej. 150"
                aria-invalid={fieldErrors.monthlyPrice ? 'true' : undefined}
                className={`mt-1.5 h-10 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors focus:ring-2 ${
                  fieldErrors.monthlyPrice
                    ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                    : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
                }`}
              />
              {fieldErrors.monthlyPrice && (
                <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                  {fieldErrors.monthlyPrice}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="assignment-billing-day"
                className="block text-xs font-semibold text-[#111111]"
              >
                Día de cobro (1–28) *
              </label>
              <input
                id="assignment-billing-day"
                type="number"
                min="1"
                max="28"
                step="1"
                value={billingDay}
                onChange={(event) => {
                  setBillingDay(event.target.value);
                  clearFieldError('billingDay');
                }}
                placeholder="5"
                aria-invalid={fieldErrors.billingDay ? 'true' : undefined}
                className={`mt-1.5 h-10 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors focus:ring-2 ${
                  fieldErrors.billingDay
                    ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                    : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
                }`}
              />
              {fieldErrors.billingDay && (
                <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                  {fieldErrors.billingDay}
                </p>
              )}
            </div>
          </div>

          {/* Status */}
          <div>
            <label
              htmlFor="assignment-status"
              className="block text-xs font-semibold text-[#111111]"
            >
              Estado *
            </label>
            <select
              id="assignment-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as AssignmentStatus)
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-[#111111] outline-none focus:border-[#F45B35] focus:ring-2 focus:ring-[#F45B35]/20"
            >
              {ASSIGNMENT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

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
              {isEdit ? 'Guardar cambios' : 'Crear asignación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
