import Link from 'next/link';
import { Sparkle } from 'lucide-react';
import { SHOW_TEACHER_SECTION } from '@/lib/features';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-100 bg-white text-[#5B616E]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-display text-base font-bold tracking-tight text-[#111111]"
          >
            <Sparkle
              className="h-4 w-4 text-[#111111]"
              fill="none"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>LingoBridge</span>
          </Link>
          <p className="mt-1.5 text-xs text-[#5B616E]">
            © {year} LingoBridge. Todos los derechos reservados.
          </p>
        </div>

        <nav
          aria-label="Enlaces del pie de página"
          className="flex flex-wrap items-center gap-6 text-sm"
        >
          <a
            href="#como-funciona"
            className="transition-colors hover:text-[#111111]"
          >
            Cómo funciona
          </a>
          <a href="#planes" className="transition-colors hover:text-[#111111]">
            Planes
          </a>
          {SHOW_TEACHER_SECTION && (
            <a href="#ensena" className="transition-colors hover:text-[#111111]">
              Enseña con nosotros
            </a>
          )}
          <a href="#profesores" className="transition-colors hover:text-[#111111]">
            Profesores
          </a>
          <Link
            href="/login"
            className="inline-flex h-9 items-center justify-center rounded-full bg-[#111111] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#F45B35]"
          >
            Iniciar Sesión
          </Link>
        </nav>
      </div>
    </footer>
  );
}
