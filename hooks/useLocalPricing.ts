'use client';

import { useEffect, useState } from 'react';
import {
  DEFAULT_PRICING,
  resolveLocalPricing,
  type ResolvedLocalPricing,
} from '@/lib/pricing';

/**
 * Resolves the visitor's local currency exclusively on the client after hydration.
 * Starts with USD so SSR and initial client markup always match without hydration errors.
 */
export function useLocalPricing(): ResolvedLocalPricing {
  const [pricing, setPricing] = useState<ResolvedLocalPricing>(DEFAULT_PRICING);

  useEffect(() => {
    let active = true;

    void resolveLocalPricing()
      .then((resolved) => {
        if (!active) return;
        setPricing((prev) =>
          prev.currency === resolved.currency &&
          prev.rate === resolved.rate &&
          prev.countryCode === resolved.countryCode
            ? prev
            : resolved
        );
      })
      .catch(() => {
        // Keep USD fallback on any unexpected failure.
      });

    return () => {
      active = false;
    };
  }, []);

  return pricing;
}
