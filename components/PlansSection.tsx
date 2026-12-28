'use client';

import { Check, ChevronDown, Globe } from 'lucide-react';
import { ScrollReveal, type StaggerIndex } from '@/components/ScrollReveal';
import {
  CURRENCY_CONFIG,
  CURRENCY_SELECTOR_OPTIONS,
  DEFAULT_PRICING,
  PLAN_CATALOG,
  formatPlanPrice,
  type CurrencyCode,
  type ResolvedLocalPricing,
} from '@/lib/pricing';
import type { CurrencyOverrideOption } from '@/hooks/useLocalPricing';

export const PLANS = PLAN_CATALOG;

interface PlansSectionProps {
  onSelectPlan: (planName: string) => void;
  pricing?: ResolvedLocalPricing;
  overrideCurrency?: CurrencyOverrideOption;
  onCurrencyChange?: (next: CurrencyOverrideOption) => void;
}

export function PlansSection({
  onSelectPlan,
  pricing = DEFAULT_PRICING,
  overrideCurrency = 'AUTO',
  onCurrencyChange,
}: PlansSectionProps) {
  const autoLabel =
    pricing.currency === 'USD'
      ? 'Auto (USD)'
      : `Auto (${pricing.currency})`;

  return (
    <section
      id="planes"
      data-active-currency={pricing.currency}
      data-rate-source={pricing.rateSource}
      className="scroll-mt-[108px] sm:scroll-mt-20 bg-white py-20 md:py-24"
    >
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

            <div className="flex flex-col items-start gap-2 md:items-end">
              {onCurrencyChange && (
                <div className="relative z-10 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#F6F7F8] pl-3 pr-2.5 py-1.5 text-xs font-semibold text-[#111111] transition-colors hover:border-slate-300 focus-within:border-[#F45B35] focus-within:ring-2 focus-within:ring-[#F45B35]/20">
                  <Globe
                    className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#5B616E]"
                    aria-hidden="true"
                  />
                  <label htmlFor="lb-currency-selector" className="sr-only">
                    Moneda de visualización
                  </label>
                  <select
                    id="lb-currency-selector"
                    name="currency"
                    aria-label="Moneda de visualización"
                    value={overrideCurrency}
                    onChange={(event) => {
                      const val = event.target.value.trim().toUpperCase();
                      onCurrencyChange(
                        val === 'AUTO' ? 'AUTO' : (val as CurrencyCode)
                      );
                    }}
                    className="relative z-10 cursor-pointer appearance-none bg-transparent pr-5 text-xs font-semibold text-[#111111] focus:outline-none"
                  >
                    <option value="AUTO" className="bg-white text-[#111111]">
                      {autoLabel}
                    </option>
                    {CURRENCY_SELECTOR_OPTIONS.map((code) => (
                      <option
                        key={code}
                        value={code}
                        className="bg-white text-[#111111]"
                      >
                        {CURRENCY_CONFIG[code].label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-2.5 z-20 h-3.5 w-3.5 text-[#5B616E]"
                    aria-hidden="true"
                  />
                </div>
              )}
              <p className="text-sm font-medium text-[#5B616E]">
                Todos los planes incluyen clase de prueba inicial
              </p>
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PLAN_CATALOG.map((plan, index) => {
            const quote = formatPlanPrice(plan.baseUsd, pricing);
            const priceSizeClass =
              quote.formattedLocal.length >= 9
                ? 'text-[1.85rem] xl:text-[2.1rem]'
                : quote.formattedLocal.length >= 7
                  ? 'text-[2.15rem] xl:text-4xl'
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

                    <p className="mt-1 text-sm text-[#5B616E]">
                      {plan.frequency}
                    </p>

                    <div className="mt-6">
                      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                        <span
                          className={`font-display ${priceSizeClass} font-bold tracking-tight text-[#111111] tabular-nums whitespace-nowrap`}
                        >
                          {quote.formattedLocal}
                        </span>
                        <span className="text-sm font-medium text-[#5B616E] whitespace-nowrap">
                          {quote.suffix}
                        </span>
                      </div>
                      {quote.isConverted && quote.usdReference && (
                        <div className="mt-1 space-y-0.5">
                          <p className="text-xs font-semibold text-[#3F444E] tabular-nums">
                            {quote.usdReference}
                          </p>
                          {quote.disclaimer && (
                            <p className="text-[11px] leading-snug text-[#5B616E]">
                              {quote.disclaimer}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#5B616E]">
                      {plan.summary}
                    </p>

                    <ul
                      className={`mt-6 space-y-3 border-t pt-6 ${
                        plan.highlighted
                          ? 'border-[#F45B35]/15'
                          : 'border-black/5'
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
                            <Check
                              className="h-3 w-3 stroke-[2.5]"
                              aria-hidden="true"
                            />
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
