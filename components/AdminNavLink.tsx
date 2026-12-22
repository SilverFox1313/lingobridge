'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const NAVIGATION_RESET_MS = 8000;

export function AdminNavLink() {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
    };
  }, []);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (isNavigating) {
      event.preventDefault();
      return;
    }

    // Preserve modifier-click new-tab behavior.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    setIsNavigating(true);

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setIsNavigating(false);
      resetTimerRef.current = null;
    }, NAVIGATION_RESET_MS);

    router.push('/admin');
  }

  return (
    <>
      {isNavigating && (
        <div
          role="progressbar"
          aria-label="Cargando panel de administración"
          className="fixed top-0 left-0 right-0 z-[60] h-[3px] overflow-hidden bg-[#FDEFE4] pointer-events-none"
        >
          <div className="lb-top-progress-bar h-full w-2/5 rounded-full bg-gradient-to-r from-[#F45B35] via-[#FF8A5B] to-[#C8F34A]" />
        </div>
      )}
      <Link
        href="/admin"
        onClick={handleClick}
        aria-disabled={isNavigating ? 'true' : undefined}
        tabIndex={isNavigating ? -1 : undefined}
        className={`text-xs text-[#5B616E] underline-offset-4 transition-colors hover:text-[#111111] hover:underline ${
          isNavigating ? 'pointer-events-none cursor-wait opacity-50' : ''
        }`}
      >
        Admin
      </Link>
    </>
  );
}
