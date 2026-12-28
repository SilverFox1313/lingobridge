'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Zap } from 'lucide-react';

const DEADLINE_STORAGE_KEY = 'lb_promo_deadline_v1';
const WINDOW_DURATION_MS = 6 * 60 * 60 * 1000; // 6-hour rolling window

function readOrCreateDeadline(): number {
  const now = Date.now();
  try {
    const raw = window.localStorage.getItem(DEADLINE_STORAGE_KEY);
    const parsed = raw ? Number(raw) : NaN;
    if (
      Number.isFinite(parsed) &&
      parsed > now + 1000 &&
      parsed <= now + WINDOW_DURATION_MS + 60_000
    ) {
      return parsed;
    }
    const nextDeadline = now + WINDOW_DURATION_MS;
    window.localStorage.setItem(DEADLINE_STORAGE_KEY, String(nextDeadline));
    return nextDeadline;
  } catch {
    return now + WINDOW_DURATION_MS;
  }
}

function resetDeadline(): number {
  const nextDeadline = Date.now() + WINDOW_DURATION_MS;
  try {
    window.localStorage.setItem(DEADLINE_STORAGE_KEY, String(nextDeadline));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
  return nextDeadline;
}

function formatCountdown(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) {
    return '--:--:--';
  }
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}

interface MobileAnnouncementBarProps {
  onBookTrial: () => void;
}

export function MobileAnnouncementBar({
  onBookTrial,
}: MobileAnnouncementBarProps) {
  const [remainingMs, setRemainingMs] = useState<number | null>(null);

  useEffect(() => {
    let deadline = readOrCreateDeadline();

    const updateTick = () => {
      const diff = deadline - Date.now();
      if (diff <= 0) {
        deadline = resetDeadline();
        setRemainingMs(deadline - Date.now());
        return;
      }
      setRemainingMs(diff);
    };

    const rafId = window.requestAnimationFrame(updateTick);
    const intervalId = window.setInterval(updateTick, 1000);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div
      role="region"
      aria-label="Promoción por tiempo limitado"
      className="relative flex h-9 w-full items-center justify-between gap-2 overflow-hidden border-b border-amber-500/30 bg-amber-300/80 px-3 text-[11px] tracking-tight shadow-[0_1px_0_rgba(120,53,15,0.08)] backdrop-blur-md sm:hidden"
    >
      {/* Full-width glass shimmer sweep running behind crisp foreground content */}
      <span
        aria-hidden="true"
        className="lb-shimmer-overlay pointer-events-none absolute inset-y-0 left-0 z-0 w-1/2"
      />

      {/* Left Zap icon */}
      <Zap
        className="relative z-10 h-3.5 w-3.5 shrink-0 fill-amber-950 text-amber-950"
        strokeWidth={2}
        aria-hidden="true"
      />

      {/* Center high-contrast dark copy + tabular countdown */}
      <div className="relative z-10 flex min-w-0 flex-1 items-center justify-start whitespace-nowrap">
        <span className="font-semibold text-amber-950 whitespace-nowrap">
          Oferta termina en{' '}
          <span
            aria-live="off"
            className="font-mono font-bold text-stone-900 tabular-nums"
          >
            {formatCountdown(remainingMs)}
          </span>
        </span>
      </div>

      {/* Right high-contrast text link */}
      <button
        type="button"
        onClick={onBookTrial}
        className="relative z-10 inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold tracking-tight text-stone-900 transition-colors hover:text-amber-950 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-1 rounded-sm"
      >
        <span>Reservar</span>
        <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
      </button>
    </div>
  );
}
