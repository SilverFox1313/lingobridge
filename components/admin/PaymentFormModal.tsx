'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Loader2, Wallet, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type {
  Payment,
  PaymentStatus,
  PaymentType,
  Profile,
} from '@/types/database';
import {
  PAYMENT_STATUS_OPTIONS,
  getCurrentMonthKey,
} from '@/components/admin/adminTypes';

interface PaymentFormModalProps {
  open: boolean;
  editingPayment: Payment | null;
  defaultMonth: string;
  profiles: Profile[];
  studentPlans: Record<string, string>;
  onClose: () => void;
  onSaved: (payment: Payment, mode: 'create' | 'edit') => void;
  onError: (message: string) => void;
}

function toDateInputValue(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export function PaymentFormModal({
  open,
  editingPayment,
  defaultMonth,
  profiles,
  studentPlans,
  onClose,
  onSaved,
  onError,
}: PaymentFormModalProps) {
  const isEdit = Boolean(editingPayment);

  const [type, setType] = useState<PaymentType>('student_income');
  const [userId, setUserId] = useState('');
  const [amount, setAmount] = useState('');
  const [billingMonth, setBillingMonth] = useState(
    defaultMonth || getCurrentMonthKey()
  );
  const [status, setStatus] = useState<PaymentStatus>('pending');
  const [paidDate, setPaidDate] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const targetRole = type === 'student_income' ? 'student' : 'teacher';
  const eligibleProfiles = profiles.filter(
    (p) =>
      p.role === targetRole ||
      (editingPayment &&
        editingPayment.type === type &&
        p.id === editingPayment.user_id)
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

      if (editingPayment) {
        setType(editingPayment.type);
        setUserId(editingPayment.user_id);
        setAmount(String(editingPayment.amount));
        setBillingMonth(editingPayment.billing_month.slice(0, 7));
        setStatus(editingPayment.status);
        setPaidDate(toDateInputValue(editingPayment.paid_at));
      } else {
        setType('student_income');
        setUserId('');
        setAmount('');
        setBillingMonth(defaultMonth || getCurrentMonthKey());
        setStatus('pending');
        setPaidDate('');
      }
    }, 0);

    return () => window.clearTimeout(id);
  }, [open, editingPayment, defaultMonth]);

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
    const numAmount = Number(amount);

    if (!userId) {
      errors.userId =
        type === 'student_income'
          ? 'Selecciona un estudiante.'
          : 'Selecciona un profesor.';
    }
    if (amount.trim() === '' || !Number.isFinite(numAmount) || numAmount < 0) {
      errors.amount = 'Ingresa un monto válido (0 o mayor).';
    }
    if (!/^\d{4}-\d{2}$/.test(billingMonth.trim())) {
      errors.billingMonth = 'Selecciona un mes válido (AAAA-MM).';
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

    const computedPaidAt =
      status === 'paid'
        ? paidDate
          ? new Date(`${paidDate}T12:00:00Z`).toISOString()
          : new Date().toISOString()
        : null;

    const payload = {
      type,
      user_id: userId,
      amount: Number(amount),
      billing_month: billingMonth.trim(),
      status,
      paid_at: computedPaidAt,
    };

    setSubmitting(true);
    setSubmitError(null);

    try {
      if (isEdit && editingPayment) {
        const { data, error } = await supabase
          .from('payments')
          .update(payload)
          .eq('id', editingPayment.id)
          .select('*')
          .single();

        if (error || !data) {
          const msg = (error?.message ?? '').toLowerCase();
          if (
            msg.includes('permission') ||
            msg.includes('row-level security')
          ) {
            setSubmitError(
              'Sin permisos para editar pagos. Revisa las políticas RLS de admin.'
            );
          } else {
            setSubmitError('No se pudo actualizar el movimiento en Supabase.');
          }
          onError('No se pudo guardar el movimiento.');
          return;
        }

        onSaved(data, 'edit');
        onClose();
      } else {
        const { data, error } = await supabase
          .from('payments')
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
              'Sin permisos para registrar pagos. Revisa las políticas RLS de admin.'
            );
          } else if (msg.includes('foreign key')) {
            setSubmitError(
              'El perfil seleccionado no existe en public.profiles.'
            );
          } else {
            setSubmitError('No se pudo registrar el movimiento en Supabase.');
          }
          onError('No se pudo registrar el movimiento.');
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
      aria-labelledby="payment-modal-title"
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
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="payment-modal-title"
                className="font-display text-lg font-bold text-[#111111]"
              >
                {isEdit ? 'Editar movimiento' : 'Registrar movimiento'}
              </h2>
              <p className="text-xs text-[#5B616E]">
                Carga un cobro de estudiante o pago a profesor en Supabase.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Cerrar formulario de movimiento"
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

          {/* Type */}
          <div>
            <label
              htmlFor="payment-type"
              className="block text-xs font-semibold text-[#111111]"
            >
              Tipo de movimiento *
            </label>
            <select
              id="payment-type"
              value={type}
              onChange={(event) => {
                const nextType = event.target.value as PaymentType;
                setType(nextType);
                setUserId('');
                clearFieldError('userId');
              }}
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-[#111111] outline-none focus:border-[#F45B35] focus:ring-2 focus:ring-[#F45B35]/20"
            >
              <option value="student_income">Cobro de estudiante</option>
              <option value="teacher_payout">Pago a profesor</option>
            </select>
          </div>

          {/* Profile */}
          <div>
            <label
              htmlFor="payment-user"
              className="block text-xs font-semibold text-[#111111]"
            >
              {type === 'student_income' ? 'Estudiante *' : 'Profesor *'}
            </label>
            <select
              id="payment-user"
              value={userId}
              onChange={(event) => {
                setUserId(event.target.value);
                clearFieldError('userId');
              }}
              aria-invalid={fieldErrors.userId ? 'true' : undefined}
              className={`mt-1.5 h-10 w-full rounded-xl border bg-white px-3 text-sm font-medium text-[#111111] outline-none transition-colors focus:ring-2 ${
                fieldErrors.userId
                  ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                  : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
              }`}
            >
              <option value="">
                {type === 'student_income'
                  ? 'Selecciona un estudiante...'
                  : 'Selecciona un profesor...'}
              </option>
              {eligibleProfiles.map((p) => {
                const plan =
                  p.role === 'student' ? studentPlans[p.id] : undefined;
                return (
                  <option key={p.id} value={p.id}>
                    {p.full_name}
                    {plan ? ` · ${plan}` : ''}
                    {p.status !== 'active' ? ' (inactivo)' : ''}
                  </option>
                );
              })}
            </select>
            {fieldErrors.userId ? (
              <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                {fieldErrors.userId}
              </p>
            ) : (
              eligibleProfiles.length === 0 && (
                <p className="mt-1 text-[11px] text-amber-800">
                  No hay perfiles de este rol todavía. Créalos en Directorio de
                  perfiles.
                </p>
              )
            )}
          </div>

          {/* Amount + Billing Month */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="payment-amount"
                className="block text-xs font-semibold text-[#111111]"
              >
                Monto (USD) *
              </label>
              <input
                id="payment-amount"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  clearFieldError('amount');
                }}
                placeholder="Ej. 150"
                aria-invalid={fieldErrors.amount ? 'true' : undefined}
                className={`mt-1.5 h-10 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors focus:ring-2 ${
                  fieldErrors.amount
                    ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                    : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
                }`}
              />
              {fieldErrors.amount && (
                <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                  {fieldErrors.amount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="payment-month"
                className="block text-xs font-semibold text-[#111111]"
              >
                Mes contable *
              </label>
              <input
                id="payment-month"
                type="month"
                value={billingMonth}
                onChange={(event) => {
                  setBillingMonth(event.target.value);
                  clearFieldError('billingMonth');
                }}
                aria-invalid={fieldErrors.billingMonth ? 'true' : undefined}
                className={`mt-1.5 h-10 w-full rounded-xl border px-3 text-sm outline-none transition-colors focus:ring-2 ${
                  fieldErrors.billingMonth
                    ? 'border-[#F45B35] bg-[#FDEFE4]/30 focus:ring-[#F45B35]/25'
                    : 'border-slate-200 focus:border-[#F45B35] focus:ring-[#F45B35]/20'
                }`}
              />
              {fieldErrors.billingMonth && (
                <p className="mt-1 text-[11px] font-medium text-[#D84622]">
                  {fieldErrors.billingMonth}
                </p>
              )}
            </div>
          </div>

          {/* Status + Paid date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="payment-status"
                className="block text-xs font-semibold text-[#111111]"
              >
                Estado *
              </label>
              <select
                id="payment-status"
                value={status}
                onChange={(event) => {
                  const next = event.target.value as PaymentStatus;
                  setStatus(next);
                  if (next === 'paid' && !paidDate) {
                    setPaidDate(new Date().toISOString().slice(0, 10));
                  }
                }}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-[#111111] outline-none focus:border-[#F45B35] focus:ring-2 focus:ring-[#F45B35]/20"
              >
                {PAYMENT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="payment-paid-date"
                className="block text-xs font-semibold text-[#111111]"
              >
                Fecha de pago
              </label>
              <input
                id="payment-paid-date"
                type="date"
                disabled={status !== 'paid'}
                value={status === 'paid' ? paidDate : ''}
                onChange={(event) => setPaidDate(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#F45B35] focus:ring-2 focus:ring-[#F45B35]/20 disabled:bg-[#F6F7F8] disabled:text-[#5B616E]"
              />
            </div>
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
              {isEdit ? 'Guardar cambios' : 'Registrar movimiento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
