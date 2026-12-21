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
      <div className="relative mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-6">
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

        {/* Zone 2: Mathematically centered desktop navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 md:absolute md:left-1/2 md:-translate-x-1/2"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 text-sm font-medium text-[#3F444E] transition-colors duration-200 hover:text-[#111111] whitespace-nowrap shrink-0 after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:rounded-full after:bg-[#F45B35] after:transition-transform after:duration-200 after:ease-out hover:after:scale-x-100 motion-reduce:after:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2 rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Mobile menu toggle */}
        <div className="flex items-center shrink-0 md:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#111111] transition-[background-color,transform] duration-200 hover:bg-black/5 active:scale-[0.96] md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35]"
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
          </nav>
        </div>
      )}
    </header>
  );
}
