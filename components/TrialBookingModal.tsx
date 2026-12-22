'use client';

import { useEffect } from 'react';
import { Sparkle, X } from 'lucide-react';
import { StudentLeadFormContent } from '@/components/StudentLeadForm';

interface TrialBookingModalProps {
  open: boolean;
  onClose: () => void;
  selectedPlan: string;
  onClearPlan: () => void;
}

export function TrialBookingModal({
  open,
  onClose,
  selectedPlan,
  onClearPlan,
}: TrialBookingModalProps) {
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[55] flex items-end justify-center bg-[#111111]/45 p-3 backdrop-blur-[2px] sm:items-center sm:p-6 md:hidden"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="trial-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="soft-card-shadow max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 pb-[calc(env(safe-area-inset-bottom)+24px)]"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C8F34A] px-3.5 py-1 text-xs font-semibold text-[#111111]">
              <Sparkle
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Clase de prueba
            </span>
            <h2
              id="trial-modal-title"
              className="mt-3 font-display text-2xl font-bold tracking-tight text-[#111111]"
            >
              Quiero aprender <span className="text-[#F45B35]">inglés</span>
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5B616E]">
              Coordinamos tu clase de prueba el mismo día por WhatsApp o correo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F6F7F8] text-[#111111] transition-colors hover:bg-[#FDEFE4] hover:text-[#F45B35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <StudentLeadFormContent
          selectedPlan={selectedPlan}
          onClearPlan={onClearPlan}
          idPrefix="modal-student"
        />
      </div>
    </div>
  );
}
