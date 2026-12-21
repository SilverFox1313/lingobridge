'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';
import { Compass, Home, Layers, Users } from 'lucide-react';

type NavId = 'hero' | 'como-funciona' | 'profesores' | 'planes';

interface BottomNavItem {
  id: NavId;
  href: string;
  label: string;
  icon: ComponentType<{
    className?: string;
    strokeWidth?: number;
    fill?: string;
    'aria-hidden'?: boolean;
  }>;
}

const NAV_ITEMS: BottomNavItem[] = [
  { id: 'hero', href: '#hero', label: 'Inicio', icon: Home },
  { id: 'como-funciona', href: '#como-funciona', label: 'Proceso', icon: Compass },
  { id: 'profesores', href: '#profesores', label: 'Profesores', icon: Users },
  { id: 'planes', href: '#planes', label: 'Planes', icon: Layers },
];

const INDICATOR_POSITION_CLASSES: Record<NavId, string> = {
  hero: '[transform:translate3d(0%,0,0)]',
  'como-funciona': '[transform:translate3d(100%,0,0)]',
  profesores: '[transform:translate3d(200%,0,0)]',
  planes: '[transform:translate3d(300%,0,0)]',
};

const MANUAL_SCROLL_LOCK_MS = 750;

export function MobileBottomNav() {
  const [activeId, setActiveId] = useState<NavId>('hero');
  const isManualScrollingRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);
  const cleanupScrollEndRef = useRef<(() => void) | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const releaseManualLock = () => {
    isManualScrollingRef.current = false;
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
      lockTimerRef.current = null;
    }
    if (cleanupScrollEndRef.current) {
      cleanupScrollEndRef.current();
      cleanupScrollEndRef.current = null;
    }
  };

  const lockManualScroll = () => {
    releaseManualLock();
    isManualScrollingRef.current = true;

    const handleScrollEnd = () => {
      releaseManualLock();
    };

    window.addEventListener('scrollend', handleScrollEnd, { once: true });
    cleanupScrollEndRef.current = () => {
      window.removeEventListener('scrollend', handleScrollEnd);
    };

    lockTimerRef.current = window.setTimeout(() => {
      releaseManualLock();
    }, MANUAL_SCROLL_LOCK_MS);
  };

  useEffect(() => {
    const computeActiveSection = () => {
      rafIdRef.current = null;

      if (isManualScrollingRef.current) {
        return;
      }

      if (window.scrollY < 120) {
        setActiveId((prev) => (prev === 'hero' ? prev : 'hero'));
        return;
      }

      const probeY = window.innerHeight * 0.38;
      let current: NavId = 'hero';

      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = item.id;
        }
      }

      setActiveId((prev) => (prev === current ? prev : current));
    };

    const scheduleUpdate = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(computeActiveSection);
    };

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
        lockTimerRef.current = null;
      }
      if (cleanupScrollEndRef.current) {
        cleanupScrollEndRef.current();
        cleanupScrollEndRef.current = null;
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  const handleSelect = (id: NavId) => {
    setActiveId(id);
    lockManualScroll();
  };

  return (
    <nav
      aria-label="Navegación móvil"
      className="fixed bottom-0 inset-x-0 z-50 md:hidden px-3 pb-[calc(env(safe-area-inset-bottom)+12px)] pointer-events-none sm:px-4"
    >
      <div className="pointer-events-auto mx-auto max-w-md rounded-full bg-white/95 p-1.5 backdrop-blur-md shadow-[0_14px_38px_-12px_rgba(17,17,17,0.18),0_2px_10px_-2px_rgba(17,17,17,0.06)] ring-1 ring-black/[0.06]">
        <div className="relative grid grid-cols-4 items-center">
          {/* Continuous GPU-composited sliding dark pill behind icons and labels */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 z-0 w-1/4 will-change-transform rounded-full bg-[#111111] shadow-[0_6px_16px_-6px_rgba(17,17,17,0.45)] transition-transform duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${INDICATOR_POSITION_CLASSES[activeId]}`}
          />

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeId === item.id;

            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative z-10 flex h-14 flex-col items-center justify-center gap-1 rounded-full px-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-1 ${
                  isActive
                    ? 'text-white'
                    : 'text-[#6E7480] hover:text-[#111111]'
                }`}
              >
                <Icon
                  className="h-[19px] w-[19px]"
                  strokeWidth={isActive ? 2.1 : 1.75}
                  fill="none"
                  aria-hidden={true}
                />
                <span
                  className={`text-[11px] leading-none tracking-tight whitespace-nowrap ${
                    isActive ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
