'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_PRICING,
  getSyncPricingForCurrency,
  isSupportedCurrencyCode,
  readPreferredCurrency,
  resolveAutoPricing,
  resolveRateForCurrency,
  writePreferredCurrency,
  type CurrencyChoice,
  type CurrencyCode,
  type ResolvedLocalPricing,
} from '@/lib/pricing';

export type CurrencyOverrideOption = CurrencyChoice;

export interface UseLocalPricingResult {
  pricing: ResolvedLocalPricing;
  currencyChoice: CurrencyChoice;
  setCurrencyChoice: (next: CurrencyChoice) => void;
}

export function useLocalPricing(): UseLocalPricingResult {
  const [pricing, setPricing] = useState<ResolvedLocalPricing>(DEFAULT_PRICING);
  const [currencyChoice, setCurrencyChoiceState] =
    useState<CurrencyChoice>('AUTO');

  const activeChoiceRef = useRef<CurrencyChoice>('AUTO');
  const seqRef = useRef(0);

  useEffect(() => {
    let mounted = true;
    const seq = ++seqRef.current;

    const saved = readPreferredCurrency();
    if (saved) {
      activeChoiceRef.current = saved;
      const syncPricing = getSyncPricingForCurrency(saved, 'manual');

      const rafId = window.requestAnimationFrame(() => {
        if (!mounted || seqRef.current !== seq) return;
        setCurrencyChoiceState(saved);
        setPricing(syncPricing);
      });

      void resolveRateForCurrency(saved, 'manual').then((resolved) => {
        if (
          !mounted ||
          seqRef.current !== seq ||
          activeChoiceRef.current !== saved
        ) {
          return;
        }
        setPricing(resolved);
      });

      return () => {
        mounted = false;
        window.cancelAnimationFrame(rafId);
      };
    }

    activeChoiceRef.current = 'AUTO';
    void resolveAutoPricing().then((resolved) => {
      if (
        !mounted ||
        seqRef.current !== seq ||
        activeChoiceRef.current !== 'AUTO' ||
        readPreferredCurrency() !== null
      ) {
        return;
      }
      setPricing(resolved);
    });

    return () => {
      mounted = false;
    };
  }, []);

  const setCurrencyChoice = useCallback((next: CurrencyChoice) => {
    const normalized =
      typeof next === 'string' ? next.trim().toUpperCase() : '';
    if (normalized !== 'AUTO' && !isSupportedCurrencyCode(normalized)) {
      return;
    }

    const choice = normalized as CurrencyChoice;
    const seq = ++seqRef.current;
    activeChoiceRef.current = choice;
    writePreferredCurrency(choice);
    setCurrencyChoiceState(choice);

    if (choice === 'AUTO') {
      void resolveAutoPricing().then((resolved) => {
        if (seqRef.current !== seq || activeChoiceRef.current !== 'AUTO') {
          return;
        }
        setPricing(resolved);
      });
      return;
    }

    const currency = choice as CurrencyCode;
    const syncPricing = getSyncPricingForCurrency(currency, 'manual');
    setPricing(syncPricing);

    void resolveRateForCurrency(currency, 'manual').then((resolved) => {
      if (seqRef.current !== seq || activeChoiceRef.current !== currency) {
        return;
      }
      setPricing(resolved);
    });
  }, []);

  return { pricing, currencyChoice, setCurrencyChoice };
}
