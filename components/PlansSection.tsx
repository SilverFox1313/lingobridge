'use client';

import { useEffect, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { ScrollReveal, type StaggerIndex } from '@/components/ScrollReveal';
import {
  CURRENCY_CONFIG,
  CURRENCY_OVERRIDE_KEY,
  CURRENCY_SELECTOR_OPTIONS,
  DEFAULT_PRICING,
  PLAN_CATALOG,
  formatPlanPrice,
  getLastPricingDebugSnapshot,
  isGeoDebugQueryEnabled,
  type CurrencyCode,
  type PricingDebugSnapshot,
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
  const autoLabel = `Auto · ${pricing.currency}`;
  const selectedDisplayLabel =
    overrideCurrency === 'AUTO'
      ? autoLabel
      : `${CURRENCY_CONFIG[overrideCurrency].symbol} · ${overrideCurrency}`;

  const [debugVisible, setDebugVisible] = useState(false);
  const [debugSnapshot, setDebugSnapshot] =
    useState<PricingDebugSnapshot | null>(null);
  const [storedOverride, setStoredOverride] = useState<string>('(none)');

  useEffect(() => {
    const enabled = isGeoDebugQueryEnabled();
    if (!enabled) return;

    const readState = () => {
      setDebugVisible(true);
      setDebugSnapshot(getLastPricingDebugSnapshot());
      try {
        setStoredOverride(
          window.localStorage.getItem(CURRENCY_OVERRIDE_KEY) ?? '(none)'
        );
      } catch {
        setStoredOverride('(blocked)');
      }
    };

    const rafId = window.requestAnimationFrame(readState);
    const timerId = window.setTimeout(readState, 1200);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [pricing.currency, pricing.source, pricing.rateSource, overrideCurrency]);

  const handleClearPricingCache = () => {
    try {
      for (const key of [
        CURRENCY_OVERRIDE_KEY,
        'lb_currency_override_v1',
        'lb_fx_rates_v4',
        'lb_country_v4',
        'lb_fx_rates_v3',
        'lb_country_v3',
      ]) {
        window.localStorage.removeItem(key);
      }
      window.location.reload();
    } catch {
      window.location.reload();
    }
  };

  return (
    <section
      id="planes"
      data-active-currency={pricing.currency}
      data-detection-source={pricing.source}
      data-rate-source={pricing.rateSource}
      className="scroll-mt-[108px] sm:scroll-mt-20 bg-white py-20 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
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

          <div className="relative z-30 flex flex-col items-start gap-2 md:items-end">
            {onCurrencyChange && (
              <div className="relative inline-flex min-h-[44px] sm:min-h-[36px] max-w-full items-center gap-2 rounded-full border border-slate-200 bg-[#F6F7F8] pl-3.5 pr-3 text-xs font-semibold text-[#111111] touch-manipulation transition-colors hover:border-slate-300 focus-within:border-[#F45B35] focus-within:ring-2 focus-within:ring-[#F45B35]/20">
                <Globe
                  className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#5B616E]"
                  aria-hidden="true"
                />
                <span className="pointer-events-none select-none whitespace-nowrap">
                  {selectedDisplayLabel}
                </span>
                <ChevronDown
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
                  className="absolute inset-0 z-20 h-full w-full cursor-pointer appearance-none rounded-full opacity-0 text-[16px] touch-manipulation focus:outline-none"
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
              </div>
            )}
            <p className="text-sm font-medium text-[#5B616E]">
              Todos los planes incluyen clase de prueba inicial
            </p>
          </div>
        </div>

        {debugVisible && debugSnapshot && (
          <div
            data-testid="lb-geo-debug"
            className="mt-4 rounded-2xl border border-amber-300 bg-amber-50/90 p-3 font-mono text-[11px] leading-relaxed text-amber-950"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="font-sans text-xs font-bold">
                Diagnóstico de moneda (?debugGeo=1)
              </strong>
              <div className="flex flex-wrap gap-1.5 font-sans">
                {onCurrencyChange && (
                  <>
                    <button
                      type="button"
                      onClick={() => onCurrencyChange('DOP')}
                      className="rounded-full bg-[#111111] px-2.5 py-1 text-[11px] font-semibold text-white"
                    >
                      Probar DOP
                    </button>
                    <button
                      type="button"
                      onClick={() => onCurrencyChange('AUTO')}
                      className="rounded-full border border-amber-400 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-950"
                    >
                      Auto
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={handleClearPricingCache}
                  className="rounded-full border border-amber-400 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-950"
                >
                  Limpiar caché
                </button>
              </div>
            </div>
            <div className="mt-2 grid grid-cols-1 gap-x-4 gap-y-0.5 sm:grid-cols-2">
              <div>currency: <b>{pricing.currency}</b> (override: <b>{overrideCurrency}</b>)</div>
              <div>preferredCurrency: <b>{storedOverride}</b></div>
              <div>countryCode: <b>{pricing.countryCode ?? 'null'}</b> · source: <b>{pricing.source}</b></div>
              <div>rate: <b>{pricing.rate}</b> ({pricing.rateSource})</div>
              <div>/api/geo: <b>{debugSnapshot.geoEndpointStatus}</b></div>
              <div>/api/fx: <b>{debugSnapshot.fxEndpointStatus}</b></div>
              <div>timeZone: <b>{debugSnapshot.timeZone}</b></div>
              <div>language: <b>{debugSnapshot.language}</b></div>
              {debugSnapshot.lastError && (
                <div className="sm:col-span-2 text-red-700">
                  lastError: <b>{debugSnapshot.lastError}</b>
                </div>
              )}
            </div>
          </div>
        )}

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
