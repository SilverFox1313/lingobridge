'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, Sparkle, X } from 'lucide-react';
import { SHOW_TEACHER_SECTION } from '@/lib/features';

const NAV_LINKS = [
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#planes', label: 'Planes' },
  ...(SHOW_TEACHER_SECTION
    ? [{ href: '#ensena', label: 'Enseña con nosotros' }]
    : []),
  { href: '#profesores', label: 'Profesores' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    const rafId = window.requestAnimationFrame(updateScroll);
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScroll);
    };
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 h-20 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md shadow-sm border-b border-black/5'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Brand wordmark with sparkle icon */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-[#111111] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2 rounded-full"
        >
          <Sparkle
            className="h-5 w-5 text-[#111111]"
            fill="none"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>LingoBridge</span>
        </Link>

        {/* Zone 2: Centered concise navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#3F444E] transition-colors hover:text-[#111111] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2 rounded-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Dark capsule CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/login"
            className="hidden md:inline-flex h-11 items-center justify-center rounded-full bg-[#111111] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#F45B35] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2"
          >
            Iniciar Sesión
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-black/5 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="mx-4 mt-1 rounded-3xl bg-white p-4 shadow-[0_20px_50px_-15px_rgba(17,17,17,0.16)] md:hidden"
        >
          <nav className="flex flex-col gap-1" aria-label="Navegación móvil">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex h-11 items-center rounded-full px-4 text-sm font-medium text-[#3F444E] transition-colors hover:bg-[#F6F7F8] hover:text-[#111111]"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 pt-2 border-t border-slate-100">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 w-full items-center justify-center rounded-full bg-[#111111] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#F45B35]"
              >
                Iniciar Sesión
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
