'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_PRICING,
  isSupportedCurrencyCode,
  readCurrencyOverride,
  resolveLocalPricing,
  resolvePricingForCurrency,
  writeCurrencyOverride,
  type CurrencyCode,
  type ResolvedLocalPricing,
} from '@/lib/pricing';

export type CurrencyOverrideOption = CurrencyCode | 'AUTO';

export interface UseLocalPricingResult {
  pricing: ResolvedLocalPricing;
  overrideCurrency: CurrencyOverrideOption;
  setCurrencyOverride: (next: CurrencyOverrideOption) => void;
}

/**
 * Resolves the visitor's local currency exclusively on the client after hydration.
 * Starts with USD so SSR and initial client markup always match without hydration errors.
 */
export function useLocalPricing(): UseLocalPricingResult {
  const [pricing, setPricing] = useState<ResolvedLocalPricing>(DEFAULT_PRICING);
  const [overrideCurrency, setOverrideCurrencyState] =
    useState<CurrencyOverrideOption>('AUTO');

  useEffect(() => {
    let active = true;

    const rafId = window.requestAnimationFrame(() => {
      const savedOverride = readCurrencyOverride();
      if (savedOverride && active) {
        setOverrideCurrencyState(savedOverride);
      }
    });

    void resolveLocalPricing()
      .then((resolved) => {
        if (!active) return;
        setPricing((prev) =>
          prev.currency === resolved.currency &&
          prev.rate === resolved.rate &&
          prev.countryCode === resolved.countryCode &&
          prev.source === resolved.source &&
          prev.rateSource === resolved.rateSource &&
          prev.isEstimatedRate === resolved.isEstimatedRate
            ? prev
            : resolved
        );
      })
      .catch(() => {
        // Keep USD fallback on any unexpected failure.
      });

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const setCurrencyOverride = useCallback((next: CurrencyOverrideOption) => {
    if (next !== 'AUTO' && !isSupportedCurrencyCode(next)) {
      return;
    }

    writeCurrencyOverride(next);
    setOverrideCurrencyState(next);

    if (next === 'AUTO') {
      void resolveLocalPricing()
        .then((resolved) => setPricing(resolved))
        .catch(() => setPricing(DEFAULT_PRICING));
      return;
    }

    void resolvePricingForCurrency(next, null, 'manual', true)
      .then((resolved) => setPricing(resolved))
      .catch(() => setPricing(DEFAULT_PRICING));
  }, []);

  return { pricing, overrideCurrency, setCurrencyOverride };
}
