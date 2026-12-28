import { NextResponse } from 'next/server';
import {
  SUPPORTED_CURRENCIES,
  isValidExchangeRate,
  type CurrencyCode,
} from '@/lib/pricing';

const FX_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const FX_TIMEOUT_MS = 2500;

let cachedFx: {
  rates: Record<CurrencyCode, number>;
  source: string;
  timestamp: number;
} | null = null;

export const dynamic = 'force-dynamic';

function extractSupportedRates(
  raw: Record<string, unknown>
): Record<CurrencyCode, number> | null {
  const dop = raw.DOP;
  const gbp = raw.GBP;
  const eur = raw.EUR;

  if (
    !isValidExchangeRate(dop) ||
    !isValidExchangeRate(gbp) ||
    !isValidExchangeRate(eur)
  ) {
    return null;
  }

  return {
    USD: 1,
    DOP: dop,
    GBP: gbp,
    EUR: eur,
  };
}

export async function GET() {
  const now = Date.now();
  if (cachedFx && now - cachedFx.timestamp <= FX_CACHE_TTL_MS) {
    return NextResponse.json(
      { rates: cachedFx.rates, source: cachedFx.source, cached: true },
      { status: 200, headers: { 'Cache-Control': 'public, s-maxage=3600' } }
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FX_TIMEOUT_MS);

  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });

    if (res.ok) {
      const data = (await res.json()) as {
        result?: unknown;
        rates?: Record<string, unknown>;
      } | null;

      if (data?.result === 'success' && data.rates) {
        const rates = extractSupportedRates(data.rates);
        if (rates) {
          cachedFx = { rates, source: 'open.er-api.com', timestamp: now };
          return NextResponse.json(
            { rates, source: 'open.er-api.com', cached: false },
            { status: 200, headers: { 'Cache-Control': 'public, s-maxage=3600' } }
          );
        }
      }
    }
  } catch {
    // Fall through to stale cache or fallback rates
  } finally {
    clearTimeout(timer);
  }

  if (cachedFx) {
    return NextResponse.json(
      { rates: cachedFx.rates, source: cachedFx.source, cached: true },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const fallbackRates: Record<CurrencyCode, number> = {
    USD: SUPPORTED_CURRENCIES.USD.fallbackRate,
    DOP: SUPPORTED_CURRENCIES.DOP.fallbackRate,
    GBP: SUPPORTED_CURRENCIES.GBP.fallbackRate,
    EUR: SUPPORTED_CURRENCIES.EUR.fallbackRate,
  };

  return NextResponse.json(
    { rates: fallbackRates, source: 'fallback', cached: false },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
