import { NextResponse } from 'next/server';
import { CURRENCY_CONFIG, isValidExchangeRate, type CurrencyCode } from '@/lib/pricing';

const FX_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const FX_TIMEOUT_MS = 2500;

interface ServerFxCache {
  rates: Partial<Record<CurrencyCode, number>>;
  sourceApi: string;
  timestamp: number;
}

let serverFxCache: ServerFxCache | null = null;

export const dynamic = 'force-dynamic';

function sanitizeRates(
  rawRates: Record<string, unknown>,
  lowercaseKeys = false
): Partial<Record<CurrencyCode, number>> | null {
  const sanitized: Partial<Record<CurrencyCode, number>> = {};
  for (const code of Object.keys(CURRENCY_CONFIG) as CurrencyCode[]) {
    const key = lowercaseKeys ? code.toLowerCase() : code;
    const val = rawRates[key];
    if (isValidExchangeRate(val)) {
      sanitized[code] = val;
    }
  }
  return Object.keys(sanitized).length > 0 ? sanitized : null;
}

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs: number
): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown> | null;
    return data && typeof data === 'object' ? data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function GET() {
  const now = Date.now();
  if (serverFxCache && now - serverFxCache.timestamp <= FX_CACHE_TTL_MS) {
    return NextResponse.json(
      {
        rates: serverFxCache.rates,
        source: serverFxCache.sourceApi,
        cached: true,
        stale: false,
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
      }
    );
  }

  // Primary live FX API
  const erApi = await fetchJsonWithTimeout(
    'https://open.er-api.com/v6/latest/USD',
    FX_TIMEOUT_MS
  );
  if (erApi && erApi.result === 'success' && erApi.rates && typeof erApi.rates === 'object') {
    const sanitized = sanitizeRates(erApi.rates as Record<string, unknown>, false);
    if (sanitized) {
      serverFxCache = { rates: sanitized, sourceApi: 'open.er-api.com', timestamp: now };
      return NextResponse.json(
        { rates: sanitized, source: 'open.er-api.com', cached: false, stale: false },
        {
          status: 200,
          headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
        }
      );
    }
  }

  // Secondary live FX API
  const currencyApi = await fetchJsonWithTimeout(
    'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
    FX_TIMEOUT_MS
  );
  if (currencyApi && currencyApi.usd && typeof currencyApi.usd === 'object') {
    const sanitized = sanitizeRates(currencyApi.usd as Record<string, unknown>, true);
    if (sanitized) {
      serverFxCache = { rates: sanitized, sourceApi: 'currency-api', timestamp: now };
      return NextResponse.json(
        { rates: sanitized, source: 'currency-api', cached: false, stale: false },
        {
          status: 200,
          headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
        }
      );
    }
  }

  // Stale server cache fallback before failing
  if (serverFxCache) {
    return NextResponse.json(
      {
        rates: serverFxCache.rates,
        source: serverFxCache.sourceApi,
        cached: true,
        stale: true,
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store, max-age=0' },
      }
    );
  }

  return NextResponse.json(
    { rates: null, source: null, cached: false, stale: false },
    { status: 503, headers: { 'Cache-Control': 'no-store, max-age=0' } }
  );
}
