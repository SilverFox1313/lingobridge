'use client';

import { useEffect } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  UserPlus,
  Video,
  X,
} from 'lucide-react';
import type { Lead, LeadStatus } from '@/types/database';
import {
  LEAD_STATUS_OPTIONS,
  formatCurrency,
  formatDateTime,
  getLeadStatusMeta,
  getLeadTypeLabel,
  getSafeExternalUrl,
  getWhatsAppHref,
  normalizeLeadStatus,
} from '@/components/admin/adminTypes';

interface LeadDetailDrawerProps {
  lead: Lead | null;
  updatingStatus: boolean;
  copiedKey: string | null;
  onClose: () => void;
  onCopy: (value: string, key: string, label: string) => void;
  onStatusChange: (leadId: string, nextStatus: LeadStatus) => void;
  onRequestConvert: (lead: Lead) => void;
}

export function LeadDetailDrawer({
  lead,
  updatingStatus,
  copiedKey,
  onClose,
  onCopy,
  onStatusChange,
  onRequestConvert,
}: LeadDetailDrawerProps) {
  useEffect(() => {
    if (!lead) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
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
  }, [lead, onClose]);

  if (!lead) return null;

  const statusMeta = getLeadStatusMeta(lead.status);
  const whatsAppHref = getWhatsAppHref(lead.phone);
  const safeVideoUrl = getSafeExternalUrl(lead.video_url);
  const isTeacher = lead.type === 'teacher';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-detail-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#111111]/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-[0_24px_60px_-20px_rgba(17,17,17,0.3)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  isTeacher
                    ? 'bg-indigo-50 text-[#252263]'
                    : 'bg-[#C8F34A]/65 text-[#111111]'
                }`}
              >
                {getLeadTypeLabel(lead.type)}
              </span>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </div>
            <h2
              id="lead-detail-title"
              className="mt-2 truncate font-display text-xl font-bold text-[#111111]"
            >
              {lead.full_name}
            </h2>
            <p className="mt-0.5 text-xs text-[#5B616E]">
              Recibido el {formatDateTime(lead.created_at)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle del lead"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F6F7F8] text-[#5B616E] transition-colors hover:bg-[#111111] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Status selector */}
          <div className="rounded-2xl bg-[#F6F7F8] p-4">
            <label
              htmlFor="drawer-lead-status"
              className="block text-[11px] font-semibold uppercase tracking-wide text-[#5B616E]"
            >
              Estado de la solicitud
            </label>
            <select
              id="drawer-lead-status"
              value={normalizeLeadStatus(String(lead.status))}
              disabled={updatingStatus}
              onChange={(event) =>
                onStatusChange(lead.id, event.target.value as LeadStatus)
              }
              className={`mt-2 h-10 w-full rounded-xl border px-3 text-sm font-semibold outline-none transition-colors focus:ring-2 disabled:opacity-60 ${statusMeta.selectClass}`}
            >
              {LEAD_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Contact block */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wide text-[#5B616E]">
              Datos de contacto
            </h3>

            {/* Email row */}
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDEFE4] text-[#F45B35]">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-[#5B616E]">Correo</p>
                  <p className="truncate text-sm font-medium text-[#111111]">
                    {lead.email}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onCopy(lead.email, `drawer-email-${lead.id}`, 'Correo copiado')
                }
                aria-label="Copiar correo electrónico"
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#F6F7F8] px-3 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
              >
                {copiedKey === `drawer-email-${lead.id}` ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copiar
                  </>
                )}
              </button>
            </div>

            {/* Phone / WhatsApp row */}
            {lead.phone ? (
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#5B616E]">
                      Teléfono / WhatsApp
                    </p>
                    <p className="truncate text-sm font-medium text-[#111111] tabular-nums">
                      {lead.phone}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onCopy(
                        lead.phone!,
                        `drawer-phone-${lead.id}`,
                        'Teléfono copiado'
                      )
                    }
                    aria-label="Copiar teléfono"
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-[#F6F7F8] px-3 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                  >
                    {copiedKey === `drawer-phone-${lead.id}` ? (
                      <Check
                        className="h-3.5 w-3.5 text-emerald-600"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                  {whatsAppHref && (
                    <a
                      href={whatsAppHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Abrir chat de WhatsApp"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white transition-colors hover:bg-emerald-700"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-3 text-xs text-[#5B616E]">
                Sin teléfono o WhatsApp registrado.
              </div>
            )}
          </div>

          {/* Academic / Rate metadata */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#F6F7F8] p-3.5">
              <p className="text-[11px] font-medium text-[#5B616E]">
                {isTeacher ? 'Nivel / Especialidad' : 'Nivel de inglés'}
              </p>
              <p className="mt-1 font-display text-sm font-bold text-[#111111]">
                {lead.english_level?.trim() || 'No especificado'}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F6F7F8] p-3.5">
              <p className="text-[11px] font-medium text-[#5B616E]">
                {isTeacher ? 'Tarifa deseada / hora' : 'Tipo de solicitud'}
              </p>
              <p className="mt-1 font-display text-sm font-bold text-[#111111]">
                {isTeacher
                  ? lead.desired_rate !== null
                    ? formatCurrency(Number(lead.desired_rate))
                    : 'No indicada'
                  : 'Estudiante'}
              </p>
            </div>
          </div>

          {/* Goal / Availability / Notes */}
          <div className="space-y-2">
            <h3 className="font-display text-xs font-bold uppercase tracking-wide text-[#5B616E]">
              {isTeacher
                ? 'Disponibilidad y notas'
                : 'Objetivo y mensaje completo'}
            </h3>
            <div className="rounded-2xl border border-slate-100 bg-[#FDEFE4]/45 p-4 text-sm leading-relaxed text-[#3F444E] whitespace-pre-wrap break-words">
              {lead.goal_or_availability?.trim() ||
                'El usuario no agregó notas adicionales.'}
            </div>
          </div>

          {/* Optional video link for teachers */}
          {safeVideoUrl && (
            <a
              href={safeVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 text-sm font-semibold text-[#111111] transition-colors hover:border-[#F45B35]/40 hover:bg-[#FDEFE4]/40"
            >
              <span className="inline-flex items-center gap-2.5">
                <Video className="h-4 w-4 text-[#F45B35]" aria-hidden="true" />
                Ver video de presentación
              </span>
              <ExternalLink
                className="h-4 w-4 text-[#5B616E]"
                aria-hidden="true"
              />
            </a>
          )}
        </div>

        {/* Footer actions */}
        <div className="border-t border-slate-100 bg-white px-6 py-4">
          <button
            type="button"
            onClick={() => onRequestConvert(lead)}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#F45B35]"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {normalizeLeadStatus(String(lead.status)) === 'approved'
              ? 'Ver / actualizar perfil'
              : 'Convertir a perfil'}
          </button>
        </div>
      </div>
    </div>
  );
}
