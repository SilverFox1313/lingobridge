'use client';

import { Check } from 'lucide-react';
import { ScrollReveal, type StaggerIndex } from '@/components/ScrollReveal';
import { formatPlanPrice } from '@/lib/pricing';
import { useLocalPricing } from '@/hooks/useLocalPricing';

export interface PlanOption {
  id: string;
  name: string;
  frequency: string;
  price: number;
  summary: string;
  features: string[];
  highlighted?: boolean;
}

export const PLANS: PlanOption[] = [
  {
    id: 'basico',
    name: 'Plan Básico',
    frequency: '2 clases por semana',
    price: 44,
    summary: 'Ideal para mantener constancia y ganar seguridad al hablar.',
    features: [
      '8 clases en vivo 1 a 1 al mes',
      'Profesor fijo asignado a tu nivel',
      'Notas y seguimiento de cada sesión',
      'Sin permanencia mínima',
    ],
  },
  {
    id: 'intensivo',
    name: 'Plan Intensivo',
    frequency: '3 clases por semana',
    price: 69,
    summary: 'Equilibrio entre ritmo de práctica y avance visible mes a mes.',
    features: [
      '12 clases en vivo 1 a 1 al mes',
      'Profesor fijo asignado a tu objetivo',
      'Material enfocado en conversación real',
      'Prioridad en reprogramación horaria',
    ],
    highlighted: true,
  },
  {
    id: 'conversacional-pro',
    name: 'Plan Conversacional Pro',
    frequency: '4 clases por semana',
    price: 94,
    summary: 'Pensado para entrevistas, trabajo remoto o metas a corto plazo.',
    features: [
      '16 clases en vivo 1 a 1 al mes',
      'Enfoque intensivo en fluidez y pronunciación',
      'Simulacros laborales y presentaciones',
      'Seguimiento mensual personalizado',
    ],
  },
];

interface PlansSectionProps {
  onSelectPlan: (planName: string) => void;
}

export function PlansSection({ onSelectPlan }: PlansSectionProps) {
  const localPricing = useLocalPricing();

  return (
    <section id="planes" className="scroll-mt-[108px] sm:scroll-mt-20 bg-white py-20 md:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <ScrollReveal>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <span className="inline-flex items-center rounded-full bg-[#FDEFE4] px-4 py-1.5 text-xs font-semibold text-[#F45B35]">
                Suscripción flexible
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#111111] md:text-4xl text-balance">
                Planes mensuales
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#5B616E]">
                Tarifas claras en tu moneda local (o USD). Pagas mes a mes por
                tus sesiones individuales sin cargos ocultos.
              </p>
            </div>
            <p className="text-sm font-medium text-[#5B616E]">
              Todos los planes incluyen clase de prueba inicial
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PLANS.map((plan, index) => {
            const formatted = formatPlanPrice(plan.price, localPricing);
            const priceSizeClass =
              formatted.displayAmount.length >= 8
                ? 'text-[2rem] xl:text-4xl'
                : formatted.displayAmount.length >= 6
                  ? 'text-4xl'
                  : 'text-5xl';

            return (
              <ScrollReveal
                key={plan.id}
                staggerIndex={index as StaggerIndex}
                className="flex"
              >
                <article
                  className={`soft-card-shadow flex w-full flex-col justify-between rounded-3xl p-8 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_24px_50px_-20px_rgba(17,17,17,0.16)] motion-reduce:transition-none ${
                    plan.highlighted
                      ? 'bg-[#FDEFE4] ring-1 ring-[#F45B35]/30'
                      : 'bg-[#F6F7F8]'
                  }`}
                >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-[#111111]">
                      {plan.name}
                    </h3>
                    {plan.highlighted && (
                      <span className="inline-flex items-center rounded-full bg-[#C8F34A] px-3 py-1 text-[11px] font-bold text-[#111111] whitespace-nowrap shrink-0">
                        Más elegido
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-[#5B616E]">{plan.frequency}</p>

                  <div className="mt-6">
                    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span
                        className={`font-display ${priceSizeClass} font-bold tracking-tight text-[#111111] tabular-nums whitespace-nowrap`}
                      >
                        {formatted.displayAmount}
                      </span>
                      <span className="text-sm font-medium text-[#5B616E] whitespace-nowrap">
                        {formatted.suffix}
                      </span>
                    </div>
                    {formatted.isConverted && formatted.usdReference && (
                      <p className="mt-1 text-xs font-medium text-[#5B616E] tabular-nums">
                        {formatted.usdReference}
                      </p>
                    )}
                  </div>

                <p className="mt-4 text-sm leading-relaxed text-[#5B616E]">
                  {plan.summary}
                </p>

                <ul
                  className={`mt-6 space-y-3 border-t pt-6 ${
                    plan.highlighted ? 'border-[#F45B35]/15' : 'border-black/5'
                  }`}
                >
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-[#111111]"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          plan.highlighted
                            ? 'bg-[#F45B35] text-white'
                            : 'bg-white text-[#252263]'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(plan.name)}
                className={`mt-8 inline-flex h-12 w-full items-center justify-center rounded-full px-6 text-sm font-semibold transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.98] motion-reduce:transition-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F45B35] focus-visible:ring-offset-2 ${
                  plan.highlighted
                    ? 'bg-[#F45B35] text-white shadow-[0_14px_28px_-10px_rgba(244,91,53,0.5)] hover:bg-[#DF4924] hover:shadow-[0_18px_32px_-10px_rgba(244,91,53,0.6)]'
                    : 'bg-[#111111] text-white hover:bg-[#F45B35] hover:shadow-[0_14px_28px_-10px_rgba(244,91,53,0.45)]'
                }`}
              >
                Elegir {plan.name.replace('Plan ', '')}
              </button>
              </article>
            </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
