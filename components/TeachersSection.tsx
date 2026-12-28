'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Award,
  Briefcase,
  Clock,
  Globe,
  MessageCircle,
  Sprout,
  type LucideIcon,
} from 'lucide-react';
import { ScrollReveal, type StaggerIndex } from '@/components/ScrollReveal';

export interface TeacherProfile {
  name: string;
  specialty: string;
  country: string;
  highlight: string;
  focusText: string;
  specialtyIcon: LucideIcon;
  specialtyIconClass: string;
  accentDotClass: string;
  focusIcon: LucideIcon;
  photoUrl: string;
  imagePosition: string;
  initials: string;
  fallbackGradient: string;
}

// Reemplaza photoUrl por las fotos reales de tus profesores cuando estén listas.
const TEACHERS: TeacherProfile[] = [
  {
    name: 'Mariana Torres',
    specialty: 'Inglés conversacional',
    country: 'México',
    highlight: 'Dinámicas de habla sin juicios',
    focusText: 'Fluidez diaria',
    specialtyIcon: MessageCircle,
    specialtyIconClass: 'text-[#FF5A36]',
    accentDotClass: 'bg-[#FF5A36]',
    focusIcon: Globe,
    photoUrl:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80',
    imagePosition: 'object-top',
    initials: 'MT',
    fallbackGradient: 'from-[#DCE7EE] via-[#EBF1F5] to-white',
  },
  {
    name: 'Gabriel Ramírez',
    specialty: 'Entrevistas y trabajo remoto',
    country: 'RD',
    highlight: 'Simulacros de reuniones reales',
    focusText: 'Inglés profesional',
    specialtyIcon: Briefcase,
    specialtyIconClass: 'text-neutral-900',
    accentDotClass: 'bg-neutral-900',
    focusIcon: Clock,
    photoUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=80',
    imagePosition: 'object-top',
    initials: 'GR',
    fallbackGradient: 'from-[#EDE4DA] via-[#F5EFE8] to-white',
  },
  {
    name: 'Camila Navarro',
    specialty: 'Bases desde cero',
    country: 'Colombia',
    highlight: 'Explicaciones claras paso a paso',
    focusText: 'Confianza inicial',
    specialtyIcon: Sprout,
    specialtyIconClass: 'text-lime-700',
    accentDotClass: 'bg-lime-600',
    focusIcon: Award,
    photoUrl:
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=900&q=80',
    imagePosition: 'object-[50%_18%]',
    initials: 'CN',
    fallbackGradient: 'from-[#F9DFE2] via-[#FCECEE] to-white',
  },
];

function TeacherCard({ teacher }: { teacher: TeacherProfile }) {
  const [imageError, setImageError] = useState(false);
  const SpecialtyIcon = teacher.specialtyIcon;
  const FocusIcon = teacher.focusIcon;

  return (
    <article className="soft-card-shadow group relative flex h-[430px] flex-col justify-end overflow-hidden rounded-3xl bg-white transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_24px_50px_-20px_rgba(17,17,17,0.18)] motion-reduce:transition-none sm:h-[450px]">
      {/* Upper full-bleed portrait photo */}
      <div className="absolute inset-0 overflow-hidden">
        {!imageError ? (
          <Image
            src={teacher.photoUrl}
            alt={`Retrato de ${teacher.name}, profesor de inglés en LingoBridge`}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className={`object-cover ${teacher.imagePosition} transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
          />
        ) : (
          <div
            className={`flex h-full w-full items-start justify-center bg-gradient-to-b pt-20 ${teacher.fallbackGradient}`}
          >
            <span className="font-display text-5xl font-bold text-[#111111]/20">
              {teacher.initials}
            </span>
          </div>
        )}
      </div>

      {/* Balanced vertical fade keeping faces crisp and unobstructed */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-white from-38% via-white/82 via-68% to-transparent"
      />

      {/* Lower content block with varied icons and clean focus pill */}
      <div className="relative z-10 px-6 pb-6 pt-6">
        <h3 className="font-display text-xl font-bold tracking-tight text-[#111111]">
          {teacher.name}
        </h3>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#5B616E]">
          <SpecialtyIcon
            className={`h-4 w-4 shrink-0 ${teacher.specialtyIconClass}`}
            aria-hidden="true"
          />
          <span>
            {teacher.specialty} · {teacher.country}
          </span>
        </p>

        <div className="mt-3 flex items-center gap-2 text-xs font-medium text-[#3F444E]">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${teacher.accentDotClass}`}
          />
          <span>{teacher.highlight}</span>
        </div>

        <div className="mt-4 border-t border-black/5 pt-3.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-1 font-display text-xs font-semibold text-[#111111]">
            <FocusIcon className="h-3.5 w-3.5 shrink-0 text-[#5B616E]" aria-hidden="true" />
            <span>{teacher.focusText}</span>
          </span>
        </div>
      </div>
    </article>
  );
}

export function TeachersSection() {
  return (
    <section
      id="profesores"
      className="scroll-mt-[108px] sm:scroll-mt-20 bg-[#FDEFE4]/60 py-20 md:bg-[#F6F7F8] md:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <ScrollReveal>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="inline-flex items-center rounded-full bg-[#C8F34A] px-4 py-1.5 text-xs font-semibold text-[#111111]">
                Profesores verificados
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#111111] md:text-4xl text-balance">
                Algunos de nuestros profesores
              </h2>
            </div>
            <p className="text-sm text-[#5B616E]">
              Acompañamiento real con tutores dedicados a tu progreso
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TEACHERS.map((teacher, index) => (
            <ScrollReveal key={teacher.name} staggerIndex={index as StaggerIndex}>
              <TeacherCard teacher={teacher} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
