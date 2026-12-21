'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

const STAGGER_DELAY_CLASSES = {
  0: 'delay-0',
  1: 'delay-[75ms]',
  2: 'delay-[150ms]',
  3: 'delay-[225ms]',
} as const;

export type StaggerIndex = keyof typeof STAGGER_DELAY_CLASSES;

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  staggerIndex?: StaggerIndex;
  distance?: 'sm' | 'md';
}

export function ScrollReveal({
  children,
  className = '',
  staggerIndex = 0,
  distance = 'md',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      const rafId = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(rafId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(node);
        }
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const hiddenTranslate =
    distance === 'sm' ? 'motion-safe:translate-y-4' : 'motion-safe:translate-y-5';
  const delayClass = isVisible ? STAGGER_DELAY_CLASSES[staggerIndex] : 'delay-0';

  return (
    <div
      ref={ref}
      className={`transform-gpu transition-[opacity,transform] duration-[550ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${delayClass} ${
        isVisible
          ? 'opacity-100 translate-y-0'
          : `motion-safe:opacity-0 ${hiddenTranslate}`
      } ${className}`}
    >
      {children}
    </div>
  );
}
