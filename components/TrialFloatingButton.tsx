'use client';

import { useEffect, useState } from 'react';

interface TrialFloatingButtonProps {
  onClick: () => void;
}

type FabPhase =
  | 'idle'
  | 'shaking'
  | 'pausing'
  | 'expanded'
  | 'closing'
  | 'collapsing';

const TIMINGS = {
  initialDelayMs: 900,
  idlePauseMs: 2200,
  shakeMs: 560,
  postShakePauseMs: 350,
  holdExpandedMs: 2800,
  fadeOutLeadMs: 180,
  collapseMs: 750,
} as const;

export function TrialFloatingButton({ onClick }: TrialFloatingButtonProps) {
  const [phase, setPhase] = useState<FabPhase>('idle');

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let timerId: number | null = null;
    let isCancelled = false;

    const schedule = (fn: () => void, delayMs: number) => {
      timerId = window.setTimeout(() => {
        if (!isCancelled) {
          fn();
        }
      }, delayMs);
    };

    const runCycle = () => {
      setPhase('shaking');
      schedule(() => {
        setPhase('pausing');
        schedule(() => {
          setPhase('expanded');
          schedule(() => {
            setPhase('closing');
            schedule(() => {
              setPhase('collapsing');
              schedule(() => {
                setPhase('idle');
                schedule(runCycle, TIMINGS.idlePauseMs);
              }, TIMINGS.collapseMs);
            }, TIMINGS.fadeOutLeadMs);
          }, TIMINGS.holdExpandedMs);
        }, TIMINGS.postShakePauseMs);
      }, TIMINGS.shakeMs);
    };

    schedule(runCycle, TIMINGS.initialDelayMs);

    return () => {
      isCancelled = true;
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  const isCapsuleOpen = phase === 'expanded' || phase === 'closing';
  const isLabelVisible = phase === 'expanded';
  const isCapsuleAnimating =
    phase === 'expanded' || phase === 'closing' || phase === 'collapsing';
  const isShaking = phase === 'shaking';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Agendar clase de prueba"
      className={`group fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+94px)] z-40 inline-flex h-12 min-w-12 items-center justify-center rounded-full border border-[#F45B35]/20 bg-gradient-to-r from-[#fff4ee] via-[#fffaf2] to-[#f4fce3] text-[#111111] shadow-[0_14px_30px_-10px_rgba(17,17,17,0.18),0_4px_12px_-4px_rgba(244,91,53,0.16)] transition-[padding,transform,box-shadow] duration-[750ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:px-4 hover:-translate-y-0.5 hover:px-4 hover:shadow-[0_18px_34px_-10px_rgba(17,17,17,0.22),0_6px_14px_-4px_rgba(244,91,53,0.22)] active:scale-[0.96] focus-visible:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2 md:hidden ${
        isCapsuleOpen ? 'px-4' : 'px-3.5'
      } ${isCapsuleAnimating ? 'will-change-[padding]' : ''}`}
    >
      {/* Diagonal metallic sheen triggered once when capsule finishes expanding */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-full"
      >
        {phase === 'expanded' && (
          <span className="lb-fab-sheen-active absolute inset-y-0 left-0 w-1/2 bg-[linear-gradient(90deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.65)_50%,rgba(255,255,255,0)_100%)] will-change-transform motion-reduce:hidden" />
        )}
      </span>

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.85}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`h-5 w-5 shrink-0 text-[#111111] ${
          isShaking ? 'lb-fab-shake-active will-change-transform' : ''
        }`}
        aria-hidden="true"
      >
        <path d="M18 10.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4.2" />
        <path d="M8 9h6" />
        <path d="M8 13h4" />
        <path d="M18.1 12.7a1.7 1.7 0 0 1 2.4 2.4L15.6 20l-3.1.5.7-2.9 4.9-4.9Z" />
      </svg>

      {/* Exact intrinsic-width capsule expansion using grid-template-columns 0fr <-> 1fr */}
      <span
        className={`grid items-center transition-[grid-template-columns,margin-left] duration-[750ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:grid-cols-[1fr] motion-reduce:ml-2 group-hover:grid-cols-[1fr] group-hover:ml-2 group-focus-visible:grid-cols-[1fr] group-focus-visible:ml-2 ${
          isCapsuleAnimating ? 'will-change-[grid-template-columns,margin-left]' : ''
        } ${isCapsuleOpen ? 'grid-cols-[1fr] ml-2' : 'grid-cols-[0fr] ml-0'}`}
      >
        <span className="min-w-0 overflow-hidden">
          <span
            className={`inline-block shrink-0 whitespace-nowrap font-display text-xs font-bold tracking-tight text-[#111111] transition-[opacity,transform] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-x-0 group-hover:opacity-100 group-hover:translate-x-0 group-hover:duration-300 group-hover:delay-150 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 ${
              isCapsuleAnimating ? 'will-change-[opacity,transform]' : ''
            } ${
              isLabelVisible
                ? 'opacity-100 translate-x-0 duration-300 delay-150'
                : 'opacity-0 translate-x-1.5 duration-150 delay-0'
            }`}
          >
            Clase de prueba
          </span>
        </span>
      </span>
    </button>
  );
}
