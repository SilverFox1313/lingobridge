'use client';

import { useEffect } from 'react';
import { StudentLeadFormContent } from '@/components/StudentLeadForm';
import type { ResolvedLocalPricing } from '@/lib/pricing';

interface TrialBookingModalProps {
  open: boolean;
  onClose: () => void;
  selectedPlan: string;
  onClearPlan: () => void;
  pricing?: ResolvedLocalPricing;
}

export function TrialBookingModal({
  open,
  onClose,
  selectedPlan,
  onClearPlan,
  pricing,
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
        className="max-h-[92dvh] w-full max-w-[540px] overflow-x-hidden overflow-y-auto rounded-3xl pb-[env(safe-area-inset-bottom)]"
      >
        <StudentLeadFormContent
          selectedPlan={selectedPlan}
          onClearPlan={onClearPlan}
          pricing={pricing}
          idPrefix="modal-student"
          headingId="trial-modal-title"
          onClose={onClose}
        />
      </div>
    </div>
  );
}
