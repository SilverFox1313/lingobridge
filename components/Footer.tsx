import { AdminNavLink } from '@/components/AdminNavLink';
import { LingoBridgeLogo } from '@/components/LingoBridgeLogo';
import { SHOW_TEACHER_SECTION } from '@/lib/features';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-100 bg-white pb-[calc(8.5rem+env(safe-area-inset-bottom))] text-[#5B616E] md:pb-0">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6">
        <div>
          <LingoBridgeLogo size="sm" />
          <p className="mt-1.5 text-xs text-[#5B616E]">
            © {year} LingoBridge. Todos los derechos reservados.
          </p>
        </div>

        <nav
          aria-label="Enlaces del pie de página"
          className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm sm:mt-0 sm:gap-x-6"
        >
          <a
            href="#como-funciona"
            className="shrink-0 whitespace-nowrap text-sm text-[#5B616E] transition-colors hover:text-[#111111]"
          >
            Cómo funciona
          </a>
          <a
            href="#planes"
            className="shrink-0 whitespace-nowrap text-sm text-[#5B616E] transition-colors hover:text-[#111111]"
          >
            Planes
          </a>
          {SHOW_TEACHER_SECTION && (
            <a
              href="#ensena"
              className="shrink-0 whitespace-nowrap text-sm text-[#5B616E] transition-colors hover:text-[#111111]"
            >
              Enseña con nosotros
            </a>
          )}
          <a
            href="#profesores"
            className="shrink-0 whitespace-nowrap text-sm text-[#5B616E] transition-colors hover:text-[#111111]"
          >
            Profesores
          </a>
          <AdminNavLink />
        </nav>
      </div>
    </footer>
  );
}
