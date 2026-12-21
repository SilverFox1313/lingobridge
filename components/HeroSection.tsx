'use client';

import { useState } from 'react';
import Image from 'next/image';
import { MotionConfig, motion } from 'motion/react';
import {
  BookOpen,
  CalendarClock,
  GraduationCap,
  MessageCircle,
  Star,
} from 'lucide-react';

const BENEFIT_CHIPS = [
  'Sin contratos forzosos',
  'Horarios flexibles',
  'Profesor fijo asignado',
];

const AVATAR_MONOS = [
  { label: 'M', bg: 'bg-[#252263] text-white' },
  { label: 'C', bg: 'bg-[#F45B35] text-white' },
  { label: 'A', bg: 'bg-[#111111] text-white' },
];

interface HeroRatingCardProps {
  variant?: 'desktop' | 'compact';
}

function HeroRatingCard({ variant = 'desktop' }: HeroRatingCardProps) {
  if (variant === 'compact') {
    return (
      <div className="floating-chip-shadow inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1.5 backdrop-blur-md whitespace-nowrap transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(17,17,17,0.2)] sm:gap-2 sm:px-3">
        <span className="inline-flex items-center gap-0.5 font-display text-[11px] font-bold text-[#111111] tabular-nums whitespace-nowrap sm:gap-1 sm:text-xs">
          <span>4.9</span>
          <Star
            className="h-3 w-3 fill-amber-400 text-amber-400"
            aria-hidden="true"
          />
        </span>
        <span className="flex items-center -space-x-2 sm:-space-x-1.5" aria-hidden="true">
          {AVATAR_MONOS.map((av) => (
            <span
              key={`compact-${av.label}`}
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold ring-1 ring-white sm:ring-2 ${av.bg}`}
            >
              {av.label}
            </span>
          ))}
        </span>
        <span className="font-display text-[11px] font-semibold text-[#111111] whitespace-nowrap sm:text-xs">
          Alumnos felices
        </span>
      </div>
    );
  }

  return (
    <div className="floating-chip-shadow flex w-44 flex-col items-center rounded-2xl bg-white/85 px-4 py-3.5 text-center backdrop-blur-md">
      <div className="flex items-center gap-1 font-display text-sm font-bold text-[#111111] tabular-nums">
        <span>4.9</span>
        <Star
          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
          aria-hidden="true"
        />
      </div>
      <div className="mt-2 flex items-center -space-x-2">
        {AVATAR_MONOS.map((av) => (
          <span
            key={`desktop-${av.label}`}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ring-2 ring-white ${av.bg}`}
          >
            {av.label}
          </span>
        ))}
      </div>
      <p className="mt-2 font-display text-xs font-semibold text-[#111111]">
        Alumnos felices
      </p>
      <p className="mt-0.5 text-[11px] leading-snug text-[#5B616E]">
        “Hablar inglés ya no me da pena”
      </p>
    </div>
  );
}

interface HeroLiveClassesCardProps {
  variant?: 'desktop' | 'compact';
}

function HeroLiveClassesCard({ variant = 'desktop' }: HeroLiveClassesCardProps) {
  if (variant === 'compact') {
    return (
      <div className="floating-chip-shadow inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1.5 backdrop-blur-md whitespace-nowrap transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(17,17,17,0.2)] sm:px-3">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
          <MessageCircle className="h-3 w-3" aria-hidden="true" />
        </span>
        <span className="font-display text-[11px] font-semibold text-[#111111] whitespace-nowrap sm:text-xs">
          Clases en vivo
        </span>
      </div>
    );
  }

  return (
    <div className="floating-chip-shadow flex items-center gap-3 rounded-2xl bg-white/85 px-4 py-3 text-left backdrop-blur-md">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="font-display text-sm font-semibold leading-tight text-[#111111] whitespace-nowrap">
          Clases en vivo
        </p>
        <p className="text-xs text-[#5B616E] whitespace-nowrap">
          Todos los niveles
        </p>
      </div>
    </div>
  );
}

export function HeroSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <section className="hero-peach-glow pt-24 pb-6 md:pt-28 md:pb-10 overflow-x-clip">
        <div className="mx-auto max-w-6xl px-6">
        {/* Hero Stage: z-10 spacious center content + z-0 subtle ambient decorations */}
        <div className="relative pt-4 pb-10 lg:pt-10 lg:pb-16">
          {/* Desktop z-0 background floating layer with balanced asymmetric placement */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute inset-0 z-0"
          >
            {/* Asymmetric upper-left stars */}
            <div className="absolute left-8 xl:left-14 top-6 flex flex-col items-start gap-1 text-amber-400 opacity-65 scale-90">
              <Star className="h-9 w-9 -rotate-12 stroke-[1.6]" />
              <Star className="ml-10 -mt-2 h-5 w-5 rotate-12 stroke-[1.7]" />
            </div>

            {/* Live classes card elevated near subtitle/buttons band, shifted slightly inward */}
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 0.78, x: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-2 xl:left-6 top-[57%] -translate-y-1/2 -rotate-2 scale-90 origin-left"
            >
              <HeroLiveClassesCard variant="desktop" />
            </motion.div>

            {/* Right rating card floating organically in background */}
            <motion.div
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 0.62, x: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-2 xl:right-6 top-24 rotate-2 scale-90 origin-right blur-[0.3px]"
            >
              <HeroRatingCard variant="desktop" />
            </motion.div>
          </div>

          {/* Center Foreground Column (z-10, airy wide measure) */}
          <div className="relative z-10 mx-auto w-full max-w-4xl xl:max-w-5xl text-center">
            {/* Top lime social proof pill */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#C8F34A] pl-1.5 pr-4 py-1.5 text-xs font-semibold text-[#111111] shadow-[0_8px_20px_-10px_rgba(17,17,17,0.18)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-10px_rgba(17,17,17,0.24)]"
            >
              <span className="flex items-center -space-x-1.5" aria-hidden="true">
                {AVATAR_MONOS.map((av) => (
                  <span
                    key={`top-${av.label}`}
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold ring-2 ring-[#C8F34A] ${av.bg}`}
                  >
                    {av.label}
                  </span>
                ))}
              </span>
              <span>Clases privadas con profesores verificados</span>
            </motion.div>

            {/* Hero H1 with mobile stars anchored cleanly to its left */}
            <div className="relative mx-auto mt-5 max-w-3xl lg:mt-6 lg:max-w-4xl">
              <div
                aria-hidden="true"
                className="pointer-events-none flex flex-col items-start gap-0.5 text-amber-400/75 absolute -left-2 -top-3 scale-75 origin-top-left z-0 lg:hidden"
              >
                <Star className="h-7 w-7 -rotate-12 stroke-[1.6]" />
                <Star className="ml-6 -mt-1.5 h-3.5 w-3.5 rotate-12 stroke-[1.8]" />
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 font-display text-[clamp(2.35rem,4.9vw,4.15rem)] font-bold leading-[1.06] tracking-tight text-[#111111] text-balance"
              >
                Desbloquea tu{' '}
                <span className="text-[#F45B35]">fluidez</span> en clases privadas
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#5B616E] md:text-lg"
            >
              Aprende inglés hablando con tu propio profesor. Ideal para trabajo,
              entrevistas y viajes, sin amarres.
            </motion.p>

            {/* Hero CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
            >
              <a
                href="#quiero-aprender"
                className="inline-flex h-12 w-full sm:w-auto items-center justify-center rounded-full bg-[#F45B35] px-7 text-sm font-semibold text-white shadow-[0_14px_28px_-10px_rgba(244,91,53,0.55)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:bg-[#DF4924] hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-10px_rgba(244,91,53,0.62)] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2"
              >
                Reservar clase de prueba
              </a>
              <a
                href="#planes"
                className="inline-flex h-12 w-full sm:w-auto items-center justify-center rounded-full border border-[#111111]/20 bg-white px-7 text-sm font-semibold text-[#111111] transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:border-[#111111] hover:bg-[#F6F7F8] hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
              >
                Ver planes
              </a>
            </motion.div>

            {/* Mobile compact single-line pills kept on one horizontal row */}
            <div className="-mx-2 mt-7 flex flex-nowrap items-center justify-center gap-2 lg:hidden">
              <HeroRatingCard variant="compact" />
              <HeroLiveClassesCard variant="compact" />
            </div>
          </div>
        </div>

        {/* Asymmetric 2-Column Visual Bento Gallery */}
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          {/* Left peach metric card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18, ease: 'easeOut' }}
            className="soft-card-shadow relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#FDEFE4] p-7 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-22px_rgba(17,17,17,0.16)] sm:p-9 lg:col-span-5"
          >
            <div className="relative z-10">
              <p className="font-display text-5xl font-bold tracking-tight text-[#111111] sm:text-6xl">
                En vivo
              </p>
              <p className="mt-2 text-sm font-medium text-[#3F444E]">
                Clases privadas personalizadas cada semana
              </p>

              <div className="mt-7 flex flex-col items-start gap-2.5">
                {BENEFIT_CHIPS.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#111111] shadow-[0_6px_18px_-8px_rgba(17,17,17,0.12)]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* Clean indigo accent visual anchored bottom-right */}
            <div className="relative z-10 mt-8 flex items-end justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#252263]">
                <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Hasta 16 sesiones al mes</span>
              </div>
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-[#252263] text-[#C8F34A] shadow-[0_14px_28px_-10px_rgba(37,34,99,0.45)]">
                <GraduationCap className="h-8 w-8 stroke-[1.7]" aria-hidden="true" />
              </div>
            </div>

            {/* Soft decorative radial circle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -right-12 h-52 w-52 rounded-full bg-[#F9DCC6]/60"
            />
          </motion.div>

          {/* Right photo card with top-left lime badge */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.26, ease: 'easeOut' }}
            className="soft-card-shadow group relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#F6F7F8] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-22px_rgba(17,17,17,0.16)] lg:col-span-7 lg:aspect-auto lg:min-h-[380px]"
          >
            {!imageError ? (
              <Image
                src="/images/teacher-workspace.jpg"
                alt="Profesora de inglés de LingoBridge impartiendo una clase privada en vivo"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#252263] via-[#1E1B4B] to-[#111111] p-8 text-center text-white">
                <BookOpen className="h-10 w-10 text-[#C8F34A]" aria-hidden="true" />
                <p className="font-display text-lg font-semibold">
                  Clases privadas online en vivo
                </p>
              </div>
            )}

            {/* Floating lime learning pill */}
            <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-[#C8F34A] px-4 py-2 text-xs font-semibold text-[#111111] shadow-[0_10px_24px_-8px_rgba(17,17,17,0.22)] transition-transform duration-200 ease-out group-hover:-translate-y-0.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#111111]">
                <BookOpen className="h-3 w-3" aria-hidden="true" />
              </span>
              <span>Aprendizaje inteligente</span>
            </div>
          </motion.div>
        </div>
        </div>
      </section>
    </MotionConfig>
  );
}
