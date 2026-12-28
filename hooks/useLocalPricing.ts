'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_PRICING,
  getInstantPricingForCurrency,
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

function isSamePricing(
  prev: ResolvedLocalPricing,
  next: ResolvedLocalPricing
): boolean {
  return (
    prev.currency === next.currency &&
    prev.rate === next.rate &&
    prev.countryCode === next.countryCode &&
    prev.source === next.source &&
    prev.rateSource === next.rateSource &&
    prev.isEstimatedRate === next.isEstimatedRate
  );
}

/**
 * Resolves the visitor's local currency exclusively on the client after hydration.
 * Starts with USD so SSR and initial client markup always match without hydration errors.
 * Manual user selections are saved in localStorage ('preferredCurrency'), applied
 * synchronously with 0ms feedback, and protected against stale async geo-IP overwrites.
 */
export function useLocalPricing(): UseLocalPricingResult {
  const [pricing, setPricing] = useState<ResolvedLocalPricing>(DEFAULT_PRICING);
  const [overrideCurrency, setOverrideCurrencyState] =
    useState<CurrencyOverrideOption>('AUTO');

  const requestSeqRef = useRef(0);
  const manualOverrideRef = useRef<CurrencyOverrideOption>('AUTO');

  useEffect(() => {
    let active = true;
    const seq = ++requestSeqRef.current;

    const savedOverride = readCurrencyOverride();
    if (savedOverride) {
      manualOverrideRef.current = savedOverride;
      const instant = getInstantPricingForCurrency(savedOverride, 'manual');

      // Defer synchronous state sync to next animation frame to satisfy React 19 effect rules
      const rafId = window.requestAnimationFrame(() => {
        if (!active || requestSeqRef.current !== seq) return;
        setOverrideCurrencyState(savedOverride);
        setPricing((prev) => (isSamePricing(prev, instant) ? prev : instant));
      });

      void resolvePricingForCurrency(savedOverride, instant.countryCode, 'manual', true)
        .then((resolved) => {
          if (
            !active ||
            requestSeqRef.current !== seq ||
            manualOverrideRef.current !== savedOverride
          ) {
            return;
          }
          setPricing((prev) => (isSamePricing(prev, resolved) ? prev : resolved));
        })
        .catch(() => {
          // Keep instant manual selection (cached or static fallback rate) — never revert to USD.
        });

      return () => {
        active = false;
        window.cancelAnimationFrame(rafId);
      };
    }

    manualOverrideRef.current = 'AUTO';
    void resolveLocalPricing()
      .then((resolved) => {
        // Never overwrite if component unmounted, a newer request started, or the user picked a currency manually.
        if (
          !active ||
          requestSeqRef.current !== seq ||
          manualOverrideRef.current !== 'AUTO' ||
          readCurrencyOverride() !== null
        ) {
          return;
        }
        setPricing((prev) => (isSamePricing(prev, resolved) ? prev : resolved));
      })
      .catch(() => {
        // Keep USD fallback on any unexpected failure in AUTO mode.
      });

    return () => {
      active = false;
    };
  }, []);

  const setCurrencyOverride = useCallback((next: CurrencyOverrideOption) => {
    const normalizedNext =
      typeof next === 'string' ? next.trim().toUpperCase() : '';
    if (
      normalizedNext !== 'AUTO' &&
      !isSupportedCurrencyCode(normalizedNext)
    ) {
      return;
    }

    const seq = ++requestSeqRef.current;

    if (normalizedNext === 'AUTO') {
      manualOverrideRef.current = 'AUTO';
      writeCurrencyOverride('AUTO');
      setOverrideCurrencyState('AUTO');

      void resolveLocalPricing()
        .then((resolved) => {
          if (
            requestSeqRef.current !== seq ||
            manualOverrideRef.current !== 'AUTO'
          ) {
            return;
          }
          setPricing((prev) => (isSamePricing(prev, resolved) ? prev : resolved));
        })
        .catch(() => {
          if (requestSeqRef.current !== seq) return;
          setPricing(DEFAULT_PRICING);
        });
      return;
    }

    const targetCurrency = normalizedNext as CurrencyCode;
    manualOverrideRef.current = targetCurrency;
    writeCurrencyOverride(targetCurrency);
    setOverrideCurrencyState(targetCurrency);

    // Apply immediately (0ms) using cache or static fallback rate so cards, USD references, and modal switch instantaneously.
    const instant = getInstantPricingForCurrency(targetCurrency, 'manual');
    setPricing((prev) => (isSamePricing(prev, instant) ? prev : instant));

    // Upgrade to live FX rate in background if available, without ever reverting a manual choice to USD.
    void resolvePricingForCurrency(
      targetCurrency,
      instant.countryCode,
      'manual',
      true
    )
      .then((resolved) => {
        if (
          requestSeqRef.current !== seq ||
          manualOverrideRef.current !== targetCurrency
        ) {
          return;
        }
        setPricing((prev) => (isSamePricing(prev, resolved) ? prev : resolved));
      })
      .catch(() => {
        // Keep instant manual currency active.
      });
  }, []);

  return { pricing, overrideCurrency, setCurrencyOverride };
}
